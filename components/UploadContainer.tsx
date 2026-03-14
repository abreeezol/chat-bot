'use client'
import React from 'react'
import {useCallback} from 'react'
import {useDropzone} from 'react-dropzone'
import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { is } from 'drizzle-orm'
import { Island_Moments } from 'next/font/google'
import { FileModel } from '@/db/schema'



type Props = {}

const UploadContainer = (props: Props) => {
  // Queries
  //使用了组件：react-query的useQuery
  const queryClient = useQueryClient()
  const {data:files, isLoading, isError} = useQuery({
    queryKey: ['files'],
    queryFn: () => axios.get('/api/get-files'),
  })
  // Mutations
  //使用了组件：react-query的useMutation，和组件axios.post
  const {mutate, isPending} = useMutation({
    mutationFn: (files:File) => {
        const formData = new FormData()
        formData.append('file', files)
        return axios.post('/api/upload', formData)
    }, 
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({queryKey: ['files']})
    },
  })
  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Do something with the files
    //console.log(acceptedFiles[0].name)
    mutate(acceptedFiles[0])
  }, [mutate])
  const {getRootProps, getInputProps, isDragActive} = useDropzone({onDrop})

  return (
    <div className='h-full w-full flex flex-col items-center'>
        <div {...getRootProps()} className='border-2 border-dashed border-gray-300 p-4 rounded-lg mt-20 w-[80%]'>
        <input {...getInputProps()} />
        {
            isPending ?
            <p className='text-center text-gray-500 text-sm'>
                Uploading...
            </p>:
            isDragActive ?
            <p className='text-center text-gray-500 text-sm'>
                拖拽到此处
            </p>:
            <p className='text-center text-gray-500 text-sm'>
                点击上传或者拖动文件到此处
            </p>
        }
        </div>
        <div className='flex flex-col items-center'>
            {
              isLoading ? <p className='text-center text-gray-500 text-sm mt-5'>Loading...</p> :
              files?.data.length ? (
                  files?.data.map((file:FileModel) => (
                      <p key={file.id} 
                      className='text-center text-gray-500 text-sm mt-8 border border-b-2 border-r-2 border-dashed p-2 rounded-md w-[80%]'>
                        {file.file_name}
                      </p>
                  ))
              ) : (
                  <p className='text-center text-gray-500 text-sm mt-5'>No files uploaded yet.</p>
              )
            }
        </div>
    </div>
  )
}

export default UploadContainer