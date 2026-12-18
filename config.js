/* Preencha com os dados do seu projeto Supabase (Project Settings > API).
   A chave "anon / public" foi feita para ficar no front-end. Quem protege
   os dados são as regras de acesso (RLS) criadas pelo arquivo supabase.sql. */
const CONFIG = {
  SUPABASE_URL: 'https://ikduxrgiyvhneaeykhoe.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlrZHV4cmdpeXZobmVhZXlraG9lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MjY0NjcsImV4cCI6MjExMzIwMjQ2N30.vlip2TARCfuzjSclM7nhRAGXI7I56E5HYXXiQAh06tI',
  // Domínios extras a esconder no código exibido aos recrutadores (opcional)
  OCULTAR_DOMINIOS: []
};