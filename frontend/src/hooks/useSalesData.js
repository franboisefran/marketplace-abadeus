import { useState, useEffect } from 'react';
import axios from 'axios';

export function useSalesData() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        setLoading(true);
        // Atualize a URL para o seu endpoint real
        const response = await axios.get('/api/merchant/dashboard/sales'); 
        setData(response.data);
      } catch (err) {
        console.error("Erro ao buscar dados do gráfico:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, []);

  return { data, loading, error };
}