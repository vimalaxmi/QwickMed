const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config({ path: './.env' });

const mergeDuplicateData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected...');

        console.log('Finding duplicate products by Product name...');
        
        // Find duplicates based on 'Product'
        const duplicates = await Product.aggregate([
            {
                $group: {
                    _id: "$Product",
                    docs: { $push: "$$ROOT" },
                    count: { $sum: 1 }
                }
            },
            {
                $match: {
                    count: { $gt: 1 },
                    _id: { $ne: null } // Make sure Product field is not null
                }
            }
        ]);

        console.log(`Found ${duplicates.length} duplicate groups.`);

        let mergedCount = 0;
        let deletedCount = 0;

        for (const group of duplicates) {
            const docs = group.docs;
            
            // Try to find the "Old" document (has description, medicine_desc, or side_effects)
            // If none of those exist, we pick the oldest document based on _id or createdAt
            let oldDoc = docs.find(d => d.description || d.medicine_desc || d.side_effects);
            
            if (!oldDoc) {
                // Fallback: sort by _id generation time (older is smaller)
                docs.sort((a, b) => {
                    const timeA = a._id.getTimestamp ? a._id.getTimestamp() : 0;
                    const timeB = b._id.getTimestamp ? b._id.getTimestamp() : 0;
                    return timeA - timeB;
                });
                oldDoc = docs[0];
            }

            // The "New" doc is any doc that isn't the oldDoc
            // If there are multiple new docs, we just take the first one other than oldDoc to get the updated prices
            const newDoc = docs.find(d => d._id.toString() !== oldDoc._id.toString());

            if (oldDoc && newDoc) {
                // Update the old document with new fields
                await Product.updateOne(
                    { _id: oldDoc._id },
                    {
                        $set: {
                            MRP: newDoc.MRP || oldDoc.MRP,
                            PuRate: newDoc.PuRate || oldDoc.PuRate,
                            Unit: newDoc.Unit || oldDoc.Unit,
                            Pack: newDoc.Pack || oldDoc.Pack,
                            Category: newDoc.Category || oldDoc.Category,
                            Company: newDoc.Company || oldDoc.Company
                        }
                    }
                );
                mergedCount++;

                // Delete all OTHER documents in this group except oldDoc
                const idsToDelete = docs.filter(d => d._id.toString() !== oldDoc._id.toString()).map(d => d._id);
                const deleteResult = await Product.deleteMany({ _id: { $in: idsToDelete } });
                deletedCount += deleteResult.deletedCount;
            }
        }

        console.log(`Successfully merged ${mergedCount} products.`);
        console.log(`Successfully deleted ${deletedCount} duplicate entries.`);
        
        process.exit(0);
    } catch (err) {
        console.error('Error merging duplicates:', err.message);
        process.exit(1);
    }
};

mergeDuplicateData();
