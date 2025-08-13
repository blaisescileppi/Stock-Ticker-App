// server.js
import express from 'express';
import cors from 'cors';
import yahooFinance from 'yahoo-finance2';

const app = express();
const PORT = process.env.PORT || 5050; // stays on 5050 so it doesn't conflict with AirPlay

app.use(cors());
app.use(express.json());

// Fetch real stock data
app.get('/stock/:ticker', async (req, res) => {
    try {
        const ticker = req.params.ticker.toUpperCase();
        const quote = await yahooFinance.quote(ticker, {}, { validateResult: false });
        
        res.json({
            symbol: quote.symbol,
            name: quote.shortName,
            price: quote.regularMarketPrice,
            change: quote.regularMarketChange,
            changePercent: quote.regularMarketChangePercent,
            marketCap: quote.marketCap
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error fetching stock data' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// const yahooFinance = require('yahoo-finance2').default;

// Historical data endpoint
// This is for past stock prices
app.get('/stock/history/:ticker', async (req, res) => {
  const { ticker } = req.params;

  try {
    // Fetch past 30 days of daily data
    const result = await yahooFinance.historical(ticker, {
      period1: '2024-07-01', // start date
      interval: '1d',        // daily prices
    });

    // Map only date & close price to keep it clean
    const history = result.map(item => ({
      date: item.date.toISOString().split('T')[0],
      close: item.close
    }));

    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not fetch historical data' });
  }
});
