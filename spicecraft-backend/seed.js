
import mongoose from 'mongoose';

mongoose.connect('mongodb://127.0.0.1:27017/spicecraft');

const Product = mongoose.model('Product', new mongoose.Schema({
  name:String, price:Number, description:String, type:String, rating:Number
}));

await Product.insertMany([
  {name:"Turmeric Powder",price:199,description:"Organic turmeric",type:"turmeric",rating:4.8},
  {name:"Red Chili Powder",price:249,description:"Spicy chili",type:"chili",rating:4.6}
]);

console.log("Data Seeded");
process.exit();
