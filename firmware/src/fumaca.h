#pragma once
#include <cstddef>
#include <cstdint>

namespace fumaca {

enum class Estado : uint8_t {
  Normal = 0, SecoAtencao = 1, FumacaSuspeita = 2,
  FumacaConfirmada = 3, RiscoAlto = 4, SemLeitura = 5, LeituraVelha = 6,
};
enum class Local : uint8_t { Sitio = 0, Escola = 1, Condominio = 2, Galpao = 3, Outro = 4 };

struct Limiares { float suspeito; float confirmado; float alto; };
Limiares limiaresDe(Local local);
Limiares limiaresComAltoProprio(Local local, float alto);

struct Leitura {
  float indiceFumaca; float umidade; float temperatura; float ventoKmh;
  uint32_t idadeSegundos; bool leituraOk;
};
constexpr float kUmidadeAlerta = 20.0f;
constexpr float kUmidadeCritica = 12.0f;
constexpr uint32_t kIdadeMaximaSegundos = 300;

Estado classificar(const Leitura& leitura, const Limiares& limiares);
Estado estadoComHisterese(Estado anterior, const Limiares& limiares,
                          const Leitura& leitura, float margem = 5.0f);
const char* nomeDoEstado(Estado estado);
uint8_t severidade(Estado estado);
float indiceFumacaDeAdc(int leituraAdc, int base, int fundo);
bool bandaDeSupervisaoOk(int leituraAdc);
float umidadeDeAdc(int leituraAdc);
int montarTelemetria(char* destino, int capacidade, const Leitura& leitura, Estado estado);
uint32_t decorridoMs(uint32_t inicioMs, uint32_t agoraMs);
bool entradaTokenValida(const char* recebido);
bool tokenConfere(const char* esperado, const char* recebido);
bool ipv4Privado(uint8_t a, uint8_t b, uint8_t c, uint8_t d);
bool urlLocalSegura(const char* url);
struct Persistido {
  uint8_t maiorFumaca = 0;
  uint32_t alertas = 0;
  uint32_t reconhecimentos = 0;
  uint32_t ultimoEstado = 5;
};

}  // namespace fumaca
