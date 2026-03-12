'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useState } from 'react';
import { Button } from "@/components/ui/button";

type Props = {}

const ChatContainer = (props: Props) => {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });
  const [input, setInput] = useState('');

  return (
    // messages
    <div className='h-full w-full flex flex-col'>
      <div className='flex-1 flex flex-col overflow-auto'>
        {messages.map(message => (
          <div key={message.id} className={`p-2 flex flex-row ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <p className={`text-sm inline-block p-2 rounded-lg ${message.role === 'user' ? 'bg-white' : 'bg-green-100'}`}>
              {message.role === 'user' ? '' : ' '}
              {message.parts.map((part, index) =>
                part.type === 'text' ? <span key={index}>{part.text}</span> : null,
              )}
            </p>
          </div>
        ))}
      </div>
      {/* input */}
      <form
        className='flex flex-row gap-2 p-2 h-15 justify-center'
        onSubmit={e => {
          e.preventDefault();
          if (input.trim()) {
            sendMessage({ text: input });
            setInput('');
          }
        }}
      >
        <input
          className='flex-1 rounded-lg border border-gray-300 text-center hover:bg-white focus:bg-white'
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={status !== 'ready'}
          placeholder="Say something..."
        />
        <Button type="submit" disabled={status !== 'ready'} className='h-full'>
          Submit
        </Button>
      </form>
    </div>
  );
}
export default ChatContainer