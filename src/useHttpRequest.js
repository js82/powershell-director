import { useState } from 'react';

export const useHttpRequest = () => {
  const [data, setData] = useState(null);

  const makeRequest = async () => {
    try {
      const response = await fetch('http://localhost:5081/PS/run?script=Get-Host');
      const json = await response.json();
      setData(json);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  return { data, makeRequest };
};