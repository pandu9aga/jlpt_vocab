import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import { parse } from 'csv-parse';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  const csvFilePath = path.resolve(__dirname, '../../asset/jlpt_vocab.csv');
  const headers = ['original', 'furigana', 'meaning', 'jlptLevel'];
  const fileContent = fs.readFileSync(csvFilePath, { encoding: 'utf-8' });

  console.log(`Loading vocabulary from ${csvFilePath}`);

  parse(fileContent, {
    delimiter: ',',
    columns: headers,
    fromLine: 2, // Skip header row
  }, async (error, result: any[]) => {
    if (error) {
      console.error(error);
      process.exit(1);
    }

    console.log(`Parsed ${result.length} rows. Upserting into database...`);
    
    // Batch upsert or createMany
    try {
      // Clear existing records completely to avoid duplicates if re-running
      await prisma.vocabulary.deleteMany({});
      
      const batches: any[][] = [];
      const batchSize = 1000;
      for (let i = 0; i < result.length; i += batchSize) {
        batches.push(result.slice(i, i + batchSize));
      }

      for (let i = 0; i < batches.length; i++) {
        await prisma.vocabulary.createMany({
          data: batches[i].map(row => ({
            original: row.original,
            furigana: row.furigana,
            meaning: row.meaning,
            jlptLevel: row.jlptLevel,
          })),
          skipDuplicates: true,
        });
        console.log(`Inserted batch ${i + 1} of ${batches.length}`);
      }
      
      console.log('Finished importing vocabulary data!');
      process.exit(0);
    } catch (dbError) {
      console.error(dbError);
      process.exit(1);
    }
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
