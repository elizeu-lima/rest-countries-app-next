import React, { CSSProperties } from 'react';
import Head from 'next/head'; // Não é necessário no App Router para <title> e <meta>, mas mantido por precaução ou se o usuário estiver usando um Next.js híbrido.

// ===========================================
// 1. Tipagem (Adicionando Capital, População, Moedas e Região)
// ===========================================

interface Currency {
  name: string;
  symbol: string;
}

interface Country {
  name: {
    common: string;
    official: string;
  };
  flags: {
    svg: string;
    alt: string;
  };
  // NOVOS CAMPOS:
  capital: string[]; 
  population: number;
  region: string;
  currencies: { [key: string]: Currency }; 
}

// ===========================================
// 2. Função de Busca de Dados (Solicitando Mais Campos)
// ===========================================

async function getCountries(): Promise<Country[]> {
  try {
    // URL ATUALIZADA: Adicionando 'capital,population,currencies,region'
    const FIELDS_TO_FETCH = 'name,flags,capital,population,currencies,region';
    const apiUrl = `https://restcountries.com/v3.1/all?fields=${FIELDS_TO_FETCH}`;
    
    const response = await fetch(apiUrl, {
      // Revalida o cache a cada 24 horas (86400 segundos)
      next: { revalidate: 86400 } 
    });

    if (!response.ok) {
      throw new Error(`Falha ao buscar dados: ${response.status} ${response.statusText}`);
    }

    const countries: Country[] = await response.json();
    return countries;

  } catch (error) {
    console.error('Erro no fetch da API:', error);
    return []; 
  }
}

// ===========================================
// 3. Componente Principal da Página (Exibindo Mais Dados)
// ===========================================

export default async function Home() {
  const countries = await getCountries();

  const sortedCountries = countries.sort((a, b) => 
    a.name.common.localeCompare(b.name.common)
  );

  // Função auxiliar para extrair a moeda principal (se existir)
  const getDisplayCurrency = (currencies: { [key: string]: Currency } | undefined): string => {
    if (!currencies) return 'N/A';
    // Pega a chave do primeiro objeto (ex: BRL)
    const currencyKey = Object.keys(currencies)[0];
    if (!currencyKey) return 'N/A';
    
    const currency = currencies[currencyKey];
    return `${currency.name} (${currency.symbol})`;
  };

  return (
    <div style={styles.container}>
      <Head>
         {/* O App Router geralmente lida com isso em layout.tsx ou com Metadata */}
        <title>Lista de Países Detalhada | Next.js API</title>
      </Head>

      <h1 style={styles.title}>🌎 Países do Mundo</h1>
      <p style={styles.subtitle}>Dados de Capital, População, Região e Moeda</p>

      {countries.length === 0 ? (
        <div style={styles.errorContainer}>
          <p>Não foi possível carregar os dados dos países. Tente novamente mais tarde.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {sortedCountries.map((country) => (
            <div key={country.name.common} style={styles.card}>
              <img
                src={country.flags.svg}
                alt={country.flags.alt || `Bandeira de ${country.name.common}`}
                style={styles.flagImage}
              />
              <h2 style={styles.countryName}>{country.name.common}</h2>
              <div style={styles.details}>
                {/* Capital: O campo capital é um array, então pegamos o primeiro item */}
                <p><strong>Capital:</strong> {country.capital?.[0] || 'N/A'}</p>
                <p><strong>População:</strong> {country.population.toLocaleString('pt-BR')}</p>
                <p><strong>Região:</strong> {country.region || 'N/A'}</p>
                <p><strong>Moeda:</strong> {getDisplayCurrency(country.currencies)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ===========================================
// 4. Estilos (Usando CSSProperties para compatibilidade com TS)
// ===========================================

interface StyleObject extends CSSProperties {
  // Adiciona tipos específicos para objetos de estilo aninhados, se necessário
}

type AppStyles = {
  [key: string]: StyleObject;
};

const styles: AppStyles = {
  container: {
    padding: '40px',
    fontFamily: 'Arial, sans-serif',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  title: {
    textAlign: 'center',
    marginBottom: '5px',
    color: '#333',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: '30px',
    color: '#666',
    fontSize: '1.1em',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', // Card um pouco maior
    gap: '30px',
  },
  card: {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '15px',
    textAlign: 'left', // Alinhamento para a esquerda para as informações detalhadas
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    transition: 'transform 0.3s, box-shadow 0.3s',
    display: 'flex',
    flexDirection: 'column',
    height: 'auto', // Ajusta a altura automaticamente
  },
  flagImage: {
    width: '100%',
    height: '150px',
    objectFit: 'cover',
    borderRadius: '4px',
    marginBottom: '15px',
    border: '1px solid #eee',
  },
  countryName: {
    fontSize: '1.4em',
    margin: '0 0 10px 0',
    color: '#0070f3',
    textAlign: 'center',
  },
  details: {
    fontSize: '0.95em',
    lineHeight: '1.6',
    paddingTop: '10px',
    borderTop: '1px solid #eee'
  },
  errorContainer: {
    textAlign: 'center',
    padding: '50px',
    color: 'red',
    border: '1px solid red',
    backgroundColor: '#ffe6e6',
    borderRadius: '5px'
  }
};