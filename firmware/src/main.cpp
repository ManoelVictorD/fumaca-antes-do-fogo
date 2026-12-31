// Fumaca antes do Fogo: firmware ESP32.
// Sensor de fumaca no ADC vira indice de 0 a 100; sensor de umidade
// supervisionado fora das bandas e cabo rompido ou curto: sem leitura,
// nunca ar limpo. Temperatura e vento entram como contexto declarado
// do dono ate haver sensor proprio ligado. LED por estado, buzzer em
// fumaca confirmada, risco alto e sem leitura, botao reconhece e
// silencia, pagina na rede local com token. Sem secrets.h: offline,
// sem credencial padrao. Watchdog ligado. OTA A/B assinado ESP-09.
#include <Arduino.h>
#include "esp09_guard.h"
#include "esp09_ota.h"
#include <Preferences.h>
#include <esp_system.h>
#include <esp_task_wdt.h>

#include "fumaca.h"

#if __has_include("secrets.h")
#include "secrets.h"
#define FUMACA_TEM_REDE 1
#include <HTTPClient.h>
#include <WebServer.h>
#include <WiFi.h>
#else
#define FUMACA_TEM_REDE 0
#endif

#ifndef FUMACA_LOCAL
#define FUMACA_LOCAL 0  // 0 = sitio (ver fumaca.h)
#endif
#ifndef FUMACA_ALTO
#define FUMACA_ALTO 0  // 0 = limiar padrao do local
#endif
#ifndef FUMACA_BASE_ADC
#define FUMACA_BASE_ADC 300  // ar limpo, calibrar
#endif
#ifndef FUMACA_FUNDO_ADC
#define FUMACA_FUNDO_ADC 3600  // fundo de escala, calibrar
#endif
#ifndef FUMACA_TEMPERATURA
#define FUMACA_TEMPERATURA 35  // contexto declarado ate ligar sensor
#endif
#ifndef FUMACA_VENTO_KMH
#define FUMACA_VENTO_KMH 0
#endif

namespace {
constexpr int kPinoFumacaAdc = 34;
constexpr int kPinoUmidadeAdc = 35;
constexpr int kPinoBotao = 26;
constexpr int kPinoLedVerde = 25;
constexpr int kPinoLedAmarelo = 33;
constexpr int kPinoLedVermelho = 32;
constexpr int kPinoBuzzer = 14;
constexpr uint32_t kAvaliacaoMs = 500;
constexpr uint32_t kSilencioMs = 30UL * 60UL * 1000UL;
constexpr uint32_t kFalhaSustentadaMs = 2000;

Preferences prefs;
fumaca::Persistido persistido;
fumaca::Estado estadoAtual = fumaca::Estado::SemLeitura;
fumaca::Limiares limiares = fumaca::limiaresComAltoProprio(
    static_cast<fumaca::Local>(FUMACA_LOCAL), FUMACA_ALTO);
fumaca::Leitura leituraAtual{0, 100, FUMACA_TEMPERATURA, FUMACA_VENTO_KMH, 0, false};
uint32_t ultimaAvaliacaoMs = 0;
uint32_t ultimaLeituraOkMs = 0;
uint32_t falhaDesdeMs = 0;
bool emFalha = true;
uint32_t silencioAteMs = 0;
uint32_t ultimoBipMs = 0;
uint32_t botaoDesdeMs = 0;
bool botaoAnterior = false;

void salvar() {
  prefs.putUChar("maior", persistido.maiorFumaca);
  prefs.putUInt("alertas", persistido.alertas);
  prefs.putUInt("reconh", persistido.reconhecimentos);
  prefs.putUInt("estado", persistido.ultimoEstado);
}
void reconhecer(uint32_t agora) {
  silencioAteMs = agora + kSilencioMs;
  persistido.reconhecimentos++;
  salvar();
  Serial.println("reconhecido: buzzer silenciado por 30 minutos");
}
void aplicarSaidas(uint32_t agora) {
  const uint8_t sev = fumaca::severidade(estadoAtual);
  digitalWrite(kPinoLedVerde, sev == 0 ? HIGH : LOW);
  digitalWrite(kPinoLedAmarelo, sev == 1 ? HIGH : LOW);
  digitalWrite(kPinoLedVermelho, sev >= 2 ? HIGH : LOW);
  const bool silenciado = static_cast<int32_t>(silencioAteMs - agora) > 0;
  if (sev >= 2 && !silenciado && fumaca::decorridoMs(ultimoBipMs, agora) >= 5000) {
    const int frequencia = estadoAtual == fumaca::Estado::RiscoAlto ? 2200
        : (estadoAtual == fumaca::Estado::SemLeitura ? 1200 : 1600);
    tone(kPinoBuzzer, frequencia, 250);
    ultimoBipMs = agora;
  }
}

#if FUMACA_TEM_REDE
WebServer servidor(80);
bool redeNoAr = false;
bool autorizado() {
  return fumaca::tokenConfere(FUMACA_TOKEN, servidor.header("X-Fumaca-Token").c_str());
}
String jsonStatus(uint32_t agora) {
  String json = "{\"estado\":\"";
  json += fumaca::nomeDoEstado(estadoAtual);
  json += "\",\"fumaca\":"; json += String(leituraAtual.indiceFumaca, 1);
  json += ",\"umidade\":"; json += String(leituraAtual.umidade, 1);
  json += ",\"temperatura\":"; json += String(leituraAtual.temperatura, 1);
  json += ",\"vento_kmh\":"; json += String(leituraAtual.ventoKmh, 1);
  json += ",\"idade_segundos\":"; json += String(leituraAtual.idadeSegundos);
  json += ",\"maior_fumaca\":"; json += String(persistido.maiorFumaca);
  json += ",\"alertas\":"; json += String(persistido.alertas);
  json += ",\"agora_ms\":"; json += String(agora);
  json += "}";
  return json;
}
void enviarWebhookSeConfigurado() {
#ifdef FUMACA_WEBHOOK_URL
  if (!fumaca::urlLocalSegura(FUMACA_WEBHOOK_URL)) {
    Serial.println("webhook recusado: endereco nao e privado local");
    return;
  }
  HTTPClient http;
  http.setConnectTimeout(2000);
  http.setTimeout(3000);
  if (http.begin(FUMACA_WEBHOOK_URL)) {
    http.addHeader("Content-Type", "application/json");
    http.addHeader("X-Fumaca-Token", FUMACA_TOKEN);
    http.POST(jsonStatus(millis()));
    http.end();
  }
#endif
}
void iniciarRede() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(FUMACA_WIFI_SSID, FUMACA_WIFI_SENHA);
  const uint32_t limite = millis() + 20000;
  while (WiFi.status() != WL_CONNECTED &&
         static_cast<int32_t>(limite - millis()) > 0) {
    delay(250);
    esp_task_wdt_reset();
  }
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("sem Wi-Fi: seguindo offline (LED, buzzer, botao)");
    return;
  }
  redeNoAr = true;
  const char* cabecalhos[] = {"X-Fumaca-Token"};
  servidor.collectHeaders(cabecalhos, 1);
  servidor.on("/status", HTTP_GET, []() {
    servidor.send(200, "application/json", jsonStatus(millis()));
  });
  servidor.on("/", HTTP_GET, []() {
    String html = "<!doctype html><html lang=\"pt-BR\"><meta charset=\"utf-8\">"
                  "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
                  "<title>Fumaca antes do Fogo</title><h1>Fumaca antes do Fogo</h1><p>Estado: ";
    html += fumaca::nomeDoEstado(estadoAtual);
    html += "</p><p>Fumaca: ";
    html += String(leituraAtual.indiceFumaca, 1);
    html += " de 100. Umidade: ";
    html += String(leituraAtual.umidade, 1);
    html += "%. Para reconhecer ou silenciar, use POST com o cabecalho X-Fumaca-Token.</p></html>";
    servidor.send(200, "text/html; charset=utf-8", html);
  });
  servidor.on("/reconhecer", HTTP_POST, []() {
    if (!autorizado()) { servidor.send(401, "application/json", "{\"erro\":\"token\"}"); return; }
    reconhecer(millis());
    servidor.send(200, "application/json", jsonStatus(millis()));
  });
  servidor.on("/silenciar", HTTP_POST, []() {
    if (!autorizado()) { servidor.send(401, "application/json", "{\"erro\":\"token\"}"); return; }
    silencioAteMs = millis() + kSilencioMs;
    servidor.send(200, "application/json", "{\"silenciado_minutos\":30}");
  });
  servidor.onNotFound([]() { servidor.send(404, "application/json", "{\"erro\":\"nao-encontrado\"}"); });
  servidor.begin();
  Serial.print("rede local no ar: http://");
  Serial.println(WiFi.localIP());
}
#endif

void avaliar(uint32_t agora) {
  const int adcFumaca = analogRead(kPinoFumacaAdc);
  const int adcUmidade = analogRead(kPinoUmidadeAdc);
  const float indice = fumaca::indiceFumacaDeAdc(adcFumaca, FUMACA_BASE_ADC, FUMACA_FUNDO_ADC);
  const bool circuitoOk = fumaca::bandaDeSupervisaoOk(adcUmidade) && indice >= 0;
  if (!circuitoOk) {
    if (!emFalha) { emFalha = true; falhaDesdeMs = agora; }
  } else {
    emFalha = false;
    ultimaLeituraOkMs = agora;
    leituraAtual.indiceFumaca = indice;
    leituraAtual.umidade = fumaca::umidadeDeAdc(adcUmidade);
  }
  const bool leituraOk = !(emFalha && fumaca::decorridoMs(falhaDesdeMs, agora) >= kFalhaSustentadaMs);
  leituraAtual.leituraOk = leituraOk;
  leituraAtual.idadeSegundos = fumaca::decorridoMs(ultimaLeituraOkMs, agora) / 1000;
  if (leituraOk && leituraAtual.indiceFumaca > persistido.maiorFumaca) {
    persistido.maiorFumaca = static_cast<uint8_t>(leituraAtual.indiceFumaca);
    salvar();
  }
  const fumaca::Estado novo = fumaca::estadoComHisterese(estadoAtual, limiares, leituraAtual);
  if (novo != estadoAtual) {
    estadoAtual = novo;
    persistido.ultimoEstado = static_cast<uint32_t>(novo);
    if (fumaca::severidade(novo) >= 2) persistido.alertas++;
    salvar();
    char telemetria[192];
    if (fumaca::montarTelemetria(telemetria, sizeof(telemetria), leituraAtual, novo) > 0) {
      Serial.println(telemetria);
    }
#if FUMACA_TEM_REDE
    if (redeNoAr && fumaca::severidade(novo) >= 2) enviarWebhookSeConfigurado();
#endif
  }
  aplicarSaidas(agora);
}
}  // namespace

static constexpr uint32_t kFirmwareSeqEsp09 = 2;
static bool g_downgrade_detectado_esp09 = false;
static void VerificarAntiRollbackEsp09() {
  Preferences prefs_esp09;
  prefs_esp09.begin("esp09", false);
  const uint32_t persistida = prefs_esp09.getUInt("fw_seq", 0);
  if (fumaca::DecidirVersao(kFirmwareSeqEsp09, persistida) ==
      fumaca::DecisaoVersao::kDowngradeRecusado) {
    g_downgrade_detectado_esp09 = true;
    Serial.println("ESP-09: downgrade recusado, sequencia persistida maior");
  }
  prefs_esp09.end();
  Serial.printf("ESP-09: sequencia %u, downgrade detectado: %s\n",
                static_cast<unsigned>(kFirmwareSeqEsp09),
                g_downgrade_detectado_esp09 ? "sim" : "nao");
}

void setup() {
  VerificarAntiRollbackEsp09();
  Serial.begin(115200);
  Serial.print("motivo do reinicio (esp_reset_reason): ");
  Serial.println(static_cast<int>(esp_reset_reason()));
  pinMode(kPinoBotao, INPUT_PULLUP);
  pinMode(kPinoLedVerde, OUTPUT);
  pinMode(kPinoLedAmarelo, OUTPUT);
  pinMode(kPinoLedVermelho, OUTPUT);
  pinMode(kPinoBuzzer, OUTPUT);
  analogReadResolution(12);
  prefs.begin("fumaca", false);
  persistido.maiorFumaca = prefs.getUChar("maior", 0);
  persistido.alertas = prefs.getUInt("alertas", 0);
  persistido.reconhecimentos = prefs.getUInt("reconh", 0);
  persistido.ultimoEstado = prefs.getUInt("estado", 5);
  esp_task_wdt_config_t wdt = {};
  wdt.timeout_ms = 30000;
  wdt.trigger_panic = true;
  esp_task_wdt_init(&wdt);
  esp_task_wdt_add(nullptr);
#if FUMACA_TEM_REDE
  iniciarRede();
#else
  Serial.println("modo offline (sem secrets.h): LED, buzzer e botao");
#endif
  ultimaAvaliacaoMs = millis();
  ultimaLeituraOkMs = millis();
  falhaDesdeMs = millis();
}

void loop() {
  fumaca::ota_aparelho::Esp09OtaSaudeTick(kFirmwareSeqEsp09);
  esp_task_wdt_reset();
  const uint32_t agora = millis();
  if (fumaca::decorridoMs(ultimaAvaliacaoMs, agora) >= kAvaliacaoMs) {
    ultimaAvaliacaoMs = agora;
    avaliar(agora);
  }
  const bool botao = digitalRead(kPinoBotao) == LOW;
  if (botao && !botaoAnterior) botaoDesdeMs = agora;
  if (!botao && botaoAnterior && fumaca::decorridoMs(botaoDesdeMs, agora) >= 800) {
    reconhecer(agora);
  }
  botaoAnterior = botao;
#if FUMACA_TEM_REDE
  if (redeNoAr) servidor.handleClient();
#endif
  delay(2);
}
