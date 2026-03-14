import { convertToModelMessages, streamText, UIMessage } from 'ai';
import { createDeepSeek } from '@ai-sdk/deepseek';
import { pc } from "@/lib/pinecone";

const indexName = 'chat-bot';
const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY ?? '',
});

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();
  console.log('Received messages:', messages);

  //读取content
  const lastMessage = messages[messages.length - 1] as any;
  console.log('Last message:', lastMessage);
  //获取最后一条消息的content
  const content = await getContent(lastMessage.parts[0].text as string);

  const result = streamText({
    model: deepseek("deepseek-chat"),
    system: 'You are a helpful assistant.here are the context:\n' + content,
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}

const getContent = async (content: string) => {
  const model = 'multilingual-e5-large';
  //conver the query into a numerical vector that Pinecone can search with
  console.log('Query content:', content);
  const queryEmbedding = await pc.inference.embed({
    model: model,
    inputs: [content],
    parameters: {
      inputType: 'query', // query表示查询，与passage相对，passage表示存数据库
    }
  });
  //search the index for the three most similar passages
  const index = pc.index(indexName);
  if (!('values' in queryEmbedding.data[0])) {
    throw new Error("Unexpected sparse embedding received");
  }
  const queryResponse = await pc.index({name:indexName}).query({
    vector: queryEmbedding.data[0].values,
    topK: 3,
    includeValues: false,
    includeMetadata: true,
  });
  console.log('Query response:', queryResponse.matches);
  return queryResponse.matches.map(match => match.metadata?.text as string).join('\n\n---\n\n');
}
