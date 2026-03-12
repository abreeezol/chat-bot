import { Pinecone } from '@pinecone-database/pinecone';

export const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!,
});
const indexName = 'chat-bot';
const dimension = 1024; // multilingual-e5-large 的维度

const createIndexIfNotExists = async () => {
    try {
        const indexes = await pc.listIndexes();
        const indexExists = indexes.indexes?.some(idx => idx.name === indexName) ?? false;
        
        if (!indexExists) {
            console.log(`Index '${indexName}' does not exist. Creating...`);
            await pc.createIndex({
                name: indexName,
                dimension: dimension,
                spec: {
                    serverless: {
                        cloud: 'gcp',
                        region: 'us-central1'
                    }
                }
            });
            console.log(`Index '${indexName}' created successfully.`);
        } else {
            console.log(`Index '${indexName}' already exists.`);
        }
    } catch (error) {
        console.error('Error checking/creating index:', error);
    }
};

createIndexIfNotExists();
