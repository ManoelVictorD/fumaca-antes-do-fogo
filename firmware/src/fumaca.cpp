#include "fumaca.h"

#include <cstdio>
#include <cstring>

namespace fumaca {

Limiares limiaresDe(Local local) {
  switch (local) {
    case Local::Sitio: return {32.0f, 52.0f, 72.0f};
    case Local::Escola: return {28.0f, 48.0f, 68.0f};
    case Local::Condominio: return {35.0f, 55.0f, 75.0f};
    case Local::Galpao: return {38.0f, 58.0f, 78.0f};
    case Local::Outro: return {35.0f, 55.0f, 75.0f};
  }
  return {35.0f, 55.0f, 75.0f};
}
Limiares limiaresComAltoProprio(Local local, float alto) {
  if (alto < 40.0f || alto > 100.0f) return limiaresDe(local);
  return {alto * 0.47f, alto * 0.73f, alto};
}
Estado classificar(const Leitura& leitura, const Limiares& limiares) {
  if (!leitura.leituraOk) return Estado::SemLeitura;
  if (leitura.idadeSegundos > kIdadeMaximaSegundos) return Estado::LeituraVelha;
  const bool muitoSeco = leitura.umidade <= kUmidadeCritica;
  const bool ventando = leitura.ventoKmh >= 30.0f;
  if (leitura.indiceFumaca >= limiares.alto ||
      (leitura.indiceFumaca >= limiares.confirmado && muitoSeco && ventando)) {
    return Estado::RiscoAlto;
  }
  if (leitura.indiceFumaca >= limiares.confirmado) return Estado::FumacaConfirmada;
  if (leitura.indiceFumaca >= limiares.suspeito) return Estado::FumacaSuspeita;
  if (leitura.umidade <= kUmidadeAlerta) return Estado::SecoAtencao;
  return Estado::Normal;
}
Estado estadoComHisterese(Estado anterior, const Limiares& limiares,
                          const Leitura& leitura, float margem) {
  const Estado atual = classificar(leitura, limiares);
  if (atual == Estado::SemLeitura || atual == Estado::LeituraVelha) return atual;
  if (static_cast<uint8_t>(atual) >= static_cast<uint8_t>(anterior)) return atual;
  float limiarAnterior = limiares.suspeito;
  if (anterior == Estado::RiscoAlto) limiarAnterior = limiares.alto;
  if (anterior == Estado::FumacaConfirmada) limiarAnterior = limiares.confirmado;
  if (leitura.indiceFumaca >= limiarAnterior - margem) return anterior;
  return atual;
}
const char* nomeDoEstado(Estado estado) {
  switch (estado) {
    case Estado::Normal: return "normal";
    case Estado::SecoAtencao: return "seco-atencao";
    case Estado::FumacaSuspeita: return "fumaca-suspeita";
    case Estado::FumacaConfirmada: return "fumaca-confirmada";
    case Estado::RiscoAlto: return "risco-alto";
    case Estado::SemLeitura: return "sem-leitura";
    case Estado::LeituraVelha: return "leitura-velha";
  }
  return "sem-leitura";
}
uint8_t severidade(Estado estado) {
  switch (estado) {
    case Estado::Normal: return 0;
    case Estado::SecoAtencao: case Estado::FumacaSuspeita: return 1;
    case Estado::FumacaConfirmada: case Estado::SemLeitura: case Estado::LeituraVelha: return 2;
    case Estado::RiscoAlto: return 3;
  }
  return 2;
}
float indiceFumacaDeAdc(int leituraAdc, int base, int fundo) {
  if (fundo <= base || base < 0 || fundo > 4095) return -1.0f;
  float indice = (static_cast<float>(leituraAdc - base) /
                  static_cast<float>(fundo - base)) * 100.0f;
  if (indice < 0.0f) indice = 0.0f;
  if (indice > 100.0f) indice = 100.0f;
  return indice;
}
bool bandaDeSupervisaoOk(int leituraAdc) { return leituraAdc > 300 && leituraAdc <= 4095; }
float umidadeDeAdc(int leituraAdc) {
  if (!bandaDeSupervisaoOk(leituraAdc)) return -1.0f;
  return 100.0f - (static_cast<float>(leituraAdc) / 4095.0f) * 100.0f;
}
int montarTelemetria(char* destino, int capacidade, const Leitura& leitura, Estado estado) {
  if (destino == nullptr || capacidade <= 0) return -1;
  const int escritos = std::snprintf(
      destino, static_cast<size_t>(capacidade),
      "fumaca=%.1f;umidade=%.1f;temperatura=%.1f;vento=%.1f;idade=%u;estado=%s",
      static_cast<double>(leitura.indiceFumaca), static_cast<double>(leitura.umidade),
      static_cast<double>(leitura.temperatura), static_cast<double>(leitura.ventoKmh),
      static_cast<unsigned>(leitura.idadeSegundos), nomeDoEstado(estado));
  if (escritos < 0 || escritos >= capacidade) return -1;
  return escritos;
}
uint32_t decorridoMs(uint32_t inicioMs, uint32_t agoraMs) { return agoraMs - inicioMs; }
bool entradaTokenValida(const char* recebido) {
  if (recebido == nullptr) return false;
  const size_t tamanho = std::strlen(recebido);
  if (tamanho < 16 || tamanho > 128) return false;
  for (size_t i = 0; i < tamanho; i++) {
    const unsigned char c = static_cast<unsigned char>(recebido[i]);
    if (c <= 32 || c >= 127) return false;
  }
  return true;
}
bool tokenConfere(const char* esperado, const char* recebido) {
  if (!entradaTokenValida(esperado) || !entradaTokenValida(recebido)) return false;
  const size_t tamanhoEsperado = std::strlen(esperado);
  const size_t tamanhoRecebido = std::strlen(recebido);
  unsigned diferenca = static_cast<unsigned>(tamanhoEsperado ^ tamanhoRecebido);
  const size_t maior = tamanhoEsperado > tamanhoRecebido ? tamanhoEsperado : tamanhoRecebido;
  for (size_t i = 0; i < maior; i++) {
    const unsigned char a = i < tamanhoEsperado ? static_cast<unsigned char>(esperado[i]) : 0;
    const unsigned char b = i < tamanhoRecebido ? static_cast<unsigned char>(recebido[i]) : 0;
    diferenca |= static_cast<unsigned>(a ^ b);
  }
  return diferenca == 0;
}
bool ipv4Privado(uint8_t a, uint8_t b, uint8_t, uint8_t) {
  if (a == 10 || a == 127) return true;
  if (a == 172 && b >= 16 && b <= 31) return true;
  if (a == 192 && b == 168) return true;
  return false;
}
bool urlLocalSegura(const char* url) {
  if (url == nullptr) return false;
  const char* prefixo = "http://";
  if (std::strncmp(url, prefixo, std::strlen(prefixo)) != 0) return false;
  const char* host = url + std::strlen(prefixo);
  unsigned partes[4] = {0, 0, 0, 0};
  const char* cursor = host;
  for (int i = 0; i < 4; i++) {
    if (*cursor < '0' || *cursor > '9') return false;
    unsigned valor = 0;
    int digitos = 0;
    while (*cursor >= '0' && *cursor <= '9' && digitos < 4) {
      valor = valor * 10 + static_cast<unsigned>(*cursor - '0');
      cursor++; digitos++;
    }
    if (valor > 255) return false;
    partes[i] = valor;
    if (i < 3) { if (*cursor != '.') return false; cursor++; }
  }
  if (*cursor != '\0' && *cursor != ':' && *cursor != '/') return false;
  return ipv4Privado(static_cast<uint8_t>(partes[0]), static_cast<uint8_t>(partes[1]),
                     static_cast<uint8_t>(partes[2]), static_cast<uint8_t>(partes[3]));
}

}  // namespace fumaca
