import { Client } from '@elastic/elasticsearch';
import dotenv from 'dotenv';

dotenv.config();

const elasticClient = new Client({
  node: process.env.ELASTICSEARCH_NODE,
  auth: {
    apiKey: process.env.ELASTICSEARCH_API_KEY!,
  },
});

async function initElasticsearch() {
  try {
    const exists = await elasticClient.indices.exists({ index: 'documents' });
    if (!exists) {
      await elasticClient.indices.create({
        index: 'documents',
        body: {
          mappings: {
            properties: {
              content: { type: 'text' },
              // Add other fields as necessary based on your document structure
            },
          },
        },
      });
      console.log('Elasticsearch index "documents" created.');
    } else {
      console.log('Elasticsearch index "documents" already exists.');
    }
  } catch (error) {
    console.error('Error initializing Elasticsearch:', error);
  }
}

export { elasticClient, initElasticsearch };
