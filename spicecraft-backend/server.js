
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/spicecraft', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(()=>console.log("MongoDB Connected"))
  .catch(err=>console.error(err));

// Product Schema
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  type: String,
  rating: Number
});

const Product = mongoose.model('Product', productSchema);

// Routes
app.get('/api/products', async (req,res)=>{
  const products = await Product.find();
  res.json(products);
});

app.post('/api/products', async (req,res)=>{
  const product = new Product(req.body);
  await product.save();
  res.json(product);
});

app.get('/api/products/:id', async (req,res)=>{
  const product = await Product.findById(req.params.id);
  res.json(product);
});

// Start server
app.listen(4000, ()=>{
  console.log("Server running on http://localhost:4000");
});
