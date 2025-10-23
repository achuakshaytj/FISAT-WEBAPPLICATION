require('dotenv').config();
const mongoose = require('mongoose');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fisat_db');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

// Print all collections and their data
const printAllCollections = async () => {
  try {
    console.log('🗄️  FISAT Database - All Collections');
    console.log('=' .repeat(60));
    
    // Get database instance
    const db = mongoose.connection.db;
    
    // List all collections
    const collections = await db.listCollections().toArray();
    
    if (collections.length === 0) {
      console.log('📭 No collections found in the database');
      return;
    }
    
    console.log(`\n📊 Found ${collections.length} collections:\n`);
    
    // Print each collection name first
    collections.forEach((collection, index) => {
      console.log(`${index + 1}. ${collection.name}`);
    });
    
    console.log('\n' + '=' .repeat(60));
    
    // Now print detailed data for each collection
    for (let i = 0; i < collections.length; i++) {
      const collectionName = collections[i].name;
      
      console.log(`\n📁 COLLECTION: ${collectionName.toUpperCase()}`);
      console.log('─' .repeat(50));
      
      try {
        // Get collection
        const collection = db.collection(collectionName);
        
        // Count documents
        const count = await collection.countDocuments();
        console.log(`📊 Document Count: ${count}`);
        
        if (count === 0) {
          console.log('📭 No documents in this collection');
          continue;
        }
        
        // Get all documents
        const documents = await collection.find({}).toArray();
        
        console.log(`\n📄 DOCUMENTS:\n`);
        
        documents.forEach((doc, index) => {
          console.log(`${index + 1}. Document ID: ${doc._id}`);
          
          // Pretty print the document
          const docCopy = { ...doc };
          delete docCopy._id; // Remove _id for cleaner display
          
          // Format dates
          Object.keys(docCopy).forEach(key => {
            if (docCopy[key] instanceof Date) {
              docCopy[key] = docCopy[key].toLocaleString();
            }
            // Handle nested objects with dates
            if (typeof docCopy[key] === 'object' && docCopy[key] !== null && !Array.isArray(docCopy[key])) {
              Object.keys(docCopy[key]).forEach(nestedKey => {
                if (docCopy[key][nestedKey] instanceof Date) {
                  docCopy[key][nestedKey] = docCopy[key][nestedKey].toLocaleString();
                }
              });
            }
          });
          
          console.log(JSON.stringify(docCopy, null, 2));
          console.log('─' .repeat(30));
        });
        
      } catch (error) {
        console.error(`❌ Error reading collection ${collectionName}:`, error.message);
      }
    }
    
    // Database statistics
    console.log('\n📈 DATABASE STATISTICS:');
    console.log('=' .repeat(40));
    
    let totalDocuments = 0;
    for (const collection of collections) {
      const count = await db.collection(collection.name).countDocuments();
      totalDocuments += count;
      console.log(`${collection.name}: ${count} documents`);
    }
    
    console.log(`\nTotal Collections: ${collections.length}`);
    console.log(`Total Documents: ${totalDocuments}`);
    
    // Database info
    const stats = await db.stats();
    console.log(`Database Size: ${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`Storage Size: ${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`);
    
  } catch (error) {
    console.error('❌ Error fetching collections:', error.message);
  }
};

// Export collections to JSON
const exportAllCollections = async () => {
  try {
    const fs = require('fs');
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    const exportData = {
      exportDate: new Date().toISOString(),
      database: db.databaseName,
      collections: {}
    };
    
    for (const collection of collections) {
      const collectionName = collection.name;
      const documents = await db.collection(collectionName).find({}).toArray();
      exportData.collections[collectionName] = {
        count: documents.length,
        documents: documents
      };
    }
    
    const filename = `fisat-database-export-${new Date().toISOString().split('T')[0]}.json`;
    fs.writeFileSync(filename, JSON.stringify(exportData, null, 2));
    
    console.log(`\n💾 Complete database exported to: ${filename}`);
    
  } catch (error) {
    console.error('❌ Export failed:', error.message);
  }
};

// Get collection indexes
const printCollectionIndexes = async () => {
  try {
    console.log('\n🔍 COLLECTION INDEXES:');
    console.log('=' .repeat(40));
    
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    for (const collection of collections) {
      const collectionName = collection.name;
      try {
        const indexes = await db.collection(collectionName).indexes();
        console.log(`\n📁 ${collectionName}:`);
        indexes.forEach((index, i) => {
          console.log(`  ${i + 1}. ${index.name}: ${JSON.stringify(index.key)}`);
        });
      } catch (error) {
        console.log(`  ❌ Could not read indexes for ${collectionName}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error fetching indexes:', error.message);
  }
};

// Main function
const main = async () => {
  await connectDB();
  
  // Print all collections and data
  await printAllCollections();
  
  // Print indexes
  await printCollectionIndexes();
  
  // Export everything
  await exportAllCollections();
  
  // Close connection
  await mongoose.connection.close();
  console.log('\n✅ Database connection closed');
};

// Run the script
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Script failed:', error.message);
    process.exit(1);
  });
}

module.exports = {
  printAllCollections,
  exportAllCollections,
  printCollectionIndexes
};
