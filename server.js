/*
Simple Express server for Farmer Zero-Waste demo.
Endpoints:
/api/items   GET -> list items
/api/items   POST -> add item {name, quantity, unit, location, expiresAt, notes}
/api/claim/:id POST -> claim item by id
*/
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store (persisting would require a DB)
let items = [
  {
    id: 1,
    name: "Surplus Tomatoes",
    quantity: 120,
    unit: "kg",
    location: "Village A",
    expiresAt: null,
    notes: "Harvest surplus after market",
    claimed: false
  },
  {
    id: 2,
    name: "Excess Green Chilies",
    quantity: 30,
    unit: "kg",
    location: "Village B",
    expiresAt: null,
    notes: "Can be donated to local food bank",
    claimed: false
  }
];
let nextId = 3;

// List items
app.get('/api/items', (req, res) => {
  res.json(items);
});

// Add item
app.post('/api/items', (req, res) => {
  const { name, quantity, unit, location, expiresAt, notes } = req.body;
  if (!name || !quantity) {
    return res.status(400).json({ error: "name and quantity required" });
  }
  const item = {
    id: nextId++,
    name,
    quantity,
    unit: unit || "kg",
    location: location || "",
    expiresAt: expiresAt || null,
    notes: notes || "",
    claimed: false
  };
  items.push(item);
  res.status(201).json(item);
});

// Claim an item (simulate matching to buyer/charity)
app.post('/api/claim/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const item = items.find(it => it.id === id);
  if (!item) return res.status(404).json({ error: "not found" });
  if (item.claimed) return res.status(400).json({ error: "already claimed" });
  item.claimed = true;
  // In a real app we'd record claimant info and notify parties
  res.json({ success: true, item });
});

// Simple health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Farmer Zero-Waste app listening on port ${PORT}`);
});
