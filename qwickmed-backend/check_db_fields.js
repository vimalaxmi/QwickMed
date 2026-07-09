const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/qwickmed', { useNewUrlParser: true, useUnifiedTopology: true });

const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }), 'products');

async function checkFields() {
    const p1 = await Product.findOne({ indications: { $exists: true } });
    const p2 = await Product.findOne({ sideEffects: { $exists: true } });
    const p3 = await Product.findOne({ Indications: { $exists: true } });
    const p4 = await Product.findOne({ SideEffects: { $exists: true } });
    const p5 = await Product.findOne({ description: { $regex: /side effect/i } });
    
    console.log("indications:", p1 ? "YES" : "NO");
    console.log("sideEffects:", p2 ? "YES" : "NO");
    console.log("Indications:", p3 ? "YES" : "NO");
    console.log("SideEffects:", p4 ? "YES" : "NO");
    console.log("in description:", p5 ? "YES" : "NO");
    if (p5) {
        console.log("Description snippet:", p5.description.substring(0, 200));
    }
    
    process.exit(0);
}
checkFields();
