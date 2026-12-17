
/*
  MEUS LPs
  Configuração da conexão com o Supabase
*/

// Dados do projeto Supabase
const SUPABASE_URL = "https://kxcqxpaxybnpzqwxywyk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4Y3F4cGF4eWJucHpxd3h5d3lrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1MDg2ODEsImV4cCI6MjExMzA4NDY4MX0.46t3RjNo9iVaX0RsbjpFftYay2gMc7K6sOUFzkxz8Bo";

// Criando a conexão
const { createClient } = window.supabase;

const supabaseClient = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// Disponibilizando a conexão para os outros arquivos JavaScript
window.supabaseClient = supabaseClient;

console.log("Conexão com o Supabase configurada.");
