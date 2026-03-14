import { NextResponse } from "next/server"
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";
import { pc } from "@/lib/pinecone";
import { Md5 } from "ts-md5";
import type { PineconeRecord } from "@pinecone-database/pinecone";
import { insetFile } from "@/index";

const indexName = 'chat-bot';
const dimension = 1024;

async function ensureIndexExists() {
    const indexes = await pc.listIndexes();
    const indexExists = indexes.indexes?.some(idx => idx.name === indexName) ?? false;
    
    if (!indexExists) {
        console.log(`Creating index '${indexName}'...`);
        await pc.createIndex({
            name: indexName,
            dimension: dimension,
            spec: {
                serverless: {
                    cloud: 'aws',
                    region: 'us-east-1'
                }
            }
        });
        console.log(`Index '${indexName}' created.`);
        await new Promise(resolve => setTimeout(resolve, 3000));
    }else{
        console.log(`Index '${indexName}' already exists. Skipping creation`);
    }
}

export async function POST(req: Request) {
    try {
        await ensureIndexExists();
        
        const formData = await req.formData()
        const file = formData.get('file') as File
        console.log("Processing file:",file.name)
        //1.分割成docs
        const buffer = await file.arrayBuffer()
        //1.1create a blob from the buffer
        const blob = new Blob([buffer],{type:'application/pdf'})
        //1.2split the blob into docs，实现加载和初步的分割
        const loader = new PDFLoader(blob);
        const docs = await loader.load()
        //2.split docs，上述按页划分，还需要更详细的划分
        const splitDocs = await Promise.all(docs.map(doc => splitDoc(doc)))
        
        //3.上传到向量库
        const res = await Promise.all(splitDocs.map(chunks => embedChunks(chunks)))
        const totalRecords = res.flat().length;
        console.log(`Uploaded ${totalRecords} records to Pinecone`);
        //4.保存到数据库里
        await insetFile(file.name, Md5.hashStr(file.name))
        //结束
        return NextResponse.json({
            message: 'File uploaded successfully',
        })
    } catch(error){
        console.log(error)
        return NextResponse.json({
            message: 'File uploaded failed',
        })
    }
    }
    
//为了在上面更清晰所写的用于调用的函数  
//2.split doc的函数
const splitDoc = async (doc: Document) => {
    const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 100, 
        chunkOverlap: 0,
    })
    const texts = await textSplitter.splitText(doc.pageContent)
    return texts
} 
//3.上传到向量库的函数
const embedChunks = async (chunks: string[]) => {
    const model = 'multilingual-e5-large';
    const responses = await pc.inference.embed({
        model: model,
        inputs: chunks,
        parameters: {
            inputType: 'passage', // passage 表示存数据库，END 表示如果文本超过模型限制，自动截断尾部防止报错
            truncate: 'END'
        }
    });
    const records: PineconeRecord[] = chunks.map((chunk, chunkIndex) => {
        const embedding = responses.data[chunkIndex];
        // 使用类型守卫确保是 DenseEmbedding
        if (!('values' in embedding)) {
            throw new Error("Unexpected sparse embedding received");
        }//让typescript知道embedding一定有values
        return {
            id: Md5.hashStr(chunk),
            values: embedding.values,
            metadata: {
                text: chunk,  // 直接作为 metadata 字段
            },
        };
    });
    return await pc.index({name:indexName}).upsert({ records });
}