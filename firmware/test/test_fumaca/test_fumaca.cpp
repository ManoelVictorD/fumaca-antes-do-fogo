#include <unity.h>

#include "fumaca.h"

using fumaca::Estado;
using fumaca::Leitura;
using fumaca::Limiares;

static const Limiares kLimiaresSitio{32.0f, 52.0f, 72.0f};

static Leitura leituraBase() {
  return Leitura{6.0f, 48.0f, 29.0f, 8.0f, 20, true};
}

void test_normal_sem_fumaca() {
  TEST_ASSERT_EQUAL(Estado::Normal,
                    fumaca::classificar(leituraBase(), kLimiaresSitio));
}
void test_ar_seco_em_atencao() {
  Leitura leitura = leituraBase();
  leitura.umidade = 16.0f;
  TEST_ASSERT_EQUAL(Estado::SecoAtencao,
                    fumaca::classificar(leitura, kLimiaresSitio));
}
void test_fumaca_suspeita_confirmada_e_alta() {
  Leitura leitura = leituraBase();
  leitura.indiceFumaca = 32.0f;
  TEST_ASSERT_EQUAL(Estado::FumacaSuspeita,
                    fumaca::classificar(leitura, kLimiaresSitio));
  leitura.indiceFumaca = 52.0f;
  TEST_ASSERT_EQUAL(Estado::FumacaConfirmada,
                    fumaca::classificar(leitura, kLimiaresSitio));
  leitura.indiceFumaca = 72.0f;
  TEST_ASSERT_EQUAL(Estado::RiscoAlto,
                    fumaca::classificar(leitura, kLimiaresSitio));
}
void test_confirmada_com_ar_critico_e_vento_vira_risco_alto() {
  Leitura leitura = leituraBase();
  leitura.indiceFumaca = 60.0f;
  leitura.umidade = 11.0f;
  leitura.ventoKmh = 38.0f;
  TEST_ASSERT_EQUAL(Estado::RiscoAlto,
                    fumaca::classificar(leitura, kLimiaresSitio));
}
void test_sem_leitura_e_leitura_velha() {
  Leitura leitura = leituraBase();
  leitura.leituraOk = false;
  TEST_ASSERT_EQUAL(Estado::SemLeitura,
                    fumaca::classificar(leitura, kLimiaresSitio));
  leitura = leituraBase();
  leitura.idadeSegundos = 301;
  TEST_ASSERT_EQUAL(Estado::LeituraVelha,
                    fumaca::classificar(leitura, kLimiaresSitio));
}
void test_calibracao_e_supervisao() {
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 0.0f, fumaca::indiceFumacaDeAdc(300, 300, 3600));
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 100.0f, fumaca::indiceFumacaDeAdc(3600, 300, 3600));
  TEST_ASSERT_TRUE(fumaca::indiceFumacaDeAdc(100, 3600, 300) < 0.0f);
  TEST_ASSERT_FALSE(fumaca::bandaDeSupervisaoOk(100));
  TEST_ASSERT_TRUE(fumaca::bandaDeSupervisaoOk(2600));
}
void test_telemetria_compacta() {
  char buffer[160];
  const Leitura leitura = leituraBase();
  const int escritos = fumaca::montarTelemetria(buffer, sizeof(buffer), leitura,
                                                Estado::Normal);
  TEST_ASSERT_TRUE(escritos > 0);
  TEST_ASSERT_NOT_NULL(strstr(buffer, "estado=normal"));
  char pequeno[8];
  TEST_ASSERT_EQUAL(-1, fumaca::montarTelemetria(pequeno, sizeof(pequeno),
                                                 leitura, Estado::Normal));
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(test_normal_sem_fumaca);
  RUN_TEST(test_ar_seco_em_atencao);
  RUN_TEST(test_fumaca_suspeita_confirmada_e_alta);
  RUN_TEST(test_confirmada_com_ar_critico_e_vento_vira_risco_alto);
  RUN_TEST(test_sem_leitura_e_leitura_velha);
  RUN_TEST(test_calibracao_e_supervisao);
  RUN_TEST(test_telemetria_compacta);
  return UNITY_END();
}
