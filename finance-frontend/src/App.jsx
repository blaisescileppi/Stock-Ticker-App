// import { useState } from 'react';
// import axios from 'axios';
// import { Line } from 'react-chartjs-2';
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Legend,
//   TimeScale
// } from 'chart.js';
// import zoomPlugin from 'chartjs-plugin-zoom';
// import 'chartjs-adapter-date-fns'; // lets Chart.js parse/format dates

// // Register Chart.js components and plugins
// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Legend,
//   TimeScale,
//   zoomPlugin
// );

// function App() {
//   const [ticker, setTicker] = useState('');
//   const [stock, setStock] = useState(null);
//   const [error, setError] = useState('');
//   const [history, setHistory] = useState([]);

//   const fetchStock = async () => {
//     try {
//       const res = await axios.get(`http://localhost:5050/stock/${ticker}`);
//       setStock(res.data);
//       setError('');

//       const histRes = await axios.get(`http://localhost:5050/stock/history/${ticker}`);
//       setHistory(histRes.data);
//     } catch (err) {
//       setError('Could not fetch stock data');
//       setStock(null);
//       setHistory([]);
//     }
//   };

//   return (
//     <div style={{ padding: '20px', fontFamily: 'Arial' }}>
//       <h1>📈 Finance Dashboard</h1>
//       <input
//         type="text"
//         placeholder="Enter ticker (AAPL)"
//         value={ticker}
//         onChange={(e) => setTicker(e.target.value)}
//       />
//       <button onClick={fetchStock}>Get Stock</button>

//       {error && <p style={{ color: 'red' }}>{error}</p>}

//       {stock && (
//         <div style={{ marginTop: '20px' }}>
//           <h2>{stock.name} ({stock.symbol})</h2>
//           <p>Price: ${stock.price}</p>
//           <p>Change: {stock.change} ({stock.changePercent}%)</p>
//           <p>Market Cap: {stock.marketCap}</p>
//         </div>
//       )}

//       {history.length > 0 && (
//         <div style={{ marginTop: '40px' }}>
//           <h3>Price History</h3>
//           <Line
//             data={{
//               labels: history.map(item => item.date),
//               datasets: [
//                 {
//                   label: `${ticker} Closing Price`,
//                   data: history.map(item => item.close),
//                   borderColor: 'rgba(75,192,192,1)',
//                   backgroundColor: 'rgba(75,192,192,0.2)',
//                 },
//               ],
//             }}
//             options={{
//               responsive: true,
//               plugins: {
//                 legend: { position: 'top' },
//                 title: { display: true, text: `${ticker} Price History` },
//                 zoom: {
//                   pan: { enabled: true, mode: 'x' },
//                   zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: 'x' }
//                 }
//               },
//               scales: {
//                 x: {
//                   type: 'time',
//                   time: {
//                     unit: 'day',
//                     tooltipFormat: 'MMM dd, yyyy'
//                   },
//                   ticks: {
//                     maxRotation: 45,
//                     minRotation: 45
//                   }
//                 },
//                 y: {
//                   beginAtZero: false
//                 }
//               }
//             }}
//           />
//         </div>
//       )}
//     </div>
//   );
// }

// // export default App;
// import React, { useState, useEffect } from "react";
// import StockChart from "./StockChart";

// export default function App() {
//   const [stockData, setStockData] = useState([]);

//   useEffect(() => {
//     fetch("http://localhost:5050/stock/AAPL") // adjust if your route is different
//       .then((res) => res.json())
//       .then((data) => setStockData(data))
//       .catch((err) => console.error(err));
//   }, []);

//   return (
//     <div>
//       <h1>Stock Chart</h1>
//       <StockChart stockData={stockData} />
//     </div>
//   );
// }
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
} from "chart.js";
import zoomPlugin from "chartjs-plugin-zoom";
import "chartjs-adapter-date-fns";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  zoomPlugin
);

export default function App() {
  const [ticker, setTicker] = useState("");
  const [stock, setStock] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const chartRef = useRef(null);

  const fetchData = async () => {
    try {
      setError("");
      if (!ticker) return;

      // Fetch current stock
      const stockRes = await axios.get(`http://localhost:5050/stock/${ticker}`);
      setStock(stockRes.data);

      // Fetch history
      const historyRes = await axios.get(`http://localhost:5050/stock/history/${ticker}`);
      setHistory(historyRes.data);

    } catch (err) {
      setError("Could not fetch stock data. Check ticker symbol.");
      setStock(null);
      setHistory([]);
    }
  };

  const resetZoom = () => {
    if (chartRef.current) {
      chartRef.current.resetZoom();
    }
  };

  const chartData = {
    labels: history.map((h) => h.date),
    datasets: [
      {
        label: `${ticker.toUpperCase()} Closing Price`,
        data: history.map((h) => h.close),
        fill: false,
        borderColor: "rgb(75, 192, 192)",
        tension: 0.1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      zoom: {
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          mode: "x",
        },
        pan: {
          enabled: true,
          mode: "x",
        },
      },
    },
    scales: {
      x: {
        type: "time",
        time: { unit: "day" },
      },
      y: {
        beginAtZero: false,
      },
    },
  };

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      <h1>📈 Stock Tracker</h1>
      <input
        type="text"
        placeholder="Enter ticker (e.g., AAPL)"
        value={ticker}
        onChange={(e) => setTicker(e.target.value)}
        style={{ padding: "8px", marginRight: "8px" }}
      />
      <button onClick={fetchData} style={{ padding: "8px" }}>
        Get Data
      </button>
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Current stock status */}
      {stock && (
        <div
          style={{
            marginTop: "20px",
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "5px",
          }}
        >
          <h2>{stock.name} ({stock.symbol})</h2>
          <p>Price: ${stock.price.toFixed(2)}</p>
          <p
            style={{
              color: stock.change >= 0 ? "green" : "red",
            }}
          >
            Change: {stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
          </p>
          <p>Market Cap: ${stock.marketCap.toLocaleString()}</p>
        </div>
      )}

      {/* History chart */}
      {history.length > 0 && (
        <div style={{ marginTop: "30px" }}>
          <Line ref={chartRef} data={chartData} options={chartOptions} />
          <button
            onClick={resetZoom}
            style={{
              marginTop: "10px",
              padding: "8px 12px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Reset Zoom
          </button>
        </div>
      )}
    </div>
  );
}
