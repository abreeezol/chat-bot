'use client'
import React from 'react'
import {useCallback} from 'react'
import {useDropzone} from 'react-dropzone'
import { useMutation } from '@tanstack/react-query'
import axios from 'axios'

type Props = {}

const UploadContainer = (props: Props) => {
  // Mutations
  const mutation = useMutation({
    mutationFn: (files:File) => {
        const formData = new FormData()
        formData.append('file', files)
        return axios.post('/api/upload', formData)
    },
    onSuccess: () => {
      // Invalidate and refetch
      
    },
  })
  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Do something with the files
    //console.log(acceptedFiles[0].name)
    mutation.mutate(acceptedFiles[0])
  }, [mutation])
  const {getRootProps, getInputProps, isDragActive} = useDropzone({onDrop})

  return (
    <div className='h-full w-full flex flex-col items-center'>
        <div {...getRootProps()} className='border-2 border-dashed border-gray-300 p-4 rounded-lg mt-20 w-[80%]'>
        <input {...getInputProps()} />
        {
            isDragActive ?
            <p className='text-center text-gray-500 text-sm'>
                拖拽到此处
            </p>:
            <p className='text-center text-gray-500 text-sm'>
                点击上传或者拖动文件到此处
            </p>
        }
        </div>
    </div>
  )
}

export default UploadContainer