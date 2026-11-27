import React, { useEffect, useState } from 'react'
import { t } from 'i18next'
import axios from 'axios'
import { useDropzone } from 'react-dropzone'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { FiUploadCloud, FiXCircle } from 'react-icons/fi'
import Pica from 'pica'

import useUtilsFunction from '@/hooks/useUtilsFunction'
import { notifyError, notifySuccess } from '@/utils/toast'
import Container from '@/components/image-uploader/Container'

const Uploader = ({
  setImageUrl,
  imageUrl,
  product,
  folder = 'kachabazar',
  targetWidth = 800,
  targetHeight = 800,
}) => {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [err, setError] = useState('')
  const pica = Pica()
  const { globalSetting } = useUtilsFunction()

  const { getRootProps, getInputProps, fileRejections } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
    },
    multiple: product ? true : false,
    maxSize: 5242880,
    maxFiles: globalSetting?.number_of_image_per_product || 2,
    onDrop: async (acceptedFiles) => {
      const resizedFiles = await Promise.all(
        acceptedFiles.map((file) => resizeImageToFixedDimensions(file, targetWidth, targetHeight)),
      )

      setFiles(
        resizedFiles.map((file) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file),
          }),
        ),
      )
    },
  })

  const resizeImageToFixedDimensions = async (file, width, height) => {
    const img = new Image()
    img.src = URL.createObjectURL(file)
    await img.decode()

    // คำนวณขนาดที่รักษา aspect ratio
    const aspectRatio = img.width / img.height
    let newWidth = width
    let newHeight = height

    if (aspectRatio > 1) {
      // รูปแนวนอน
      newHeight = Math.round(width / aspectRatio)
    } else {
      // รูปแนวตั้ง
      newWidth = Math.round(height * aspectRatio)
    }

    const canvas = document.createElement('canvas')
    canvas.width = newWidth
    canvas.height = newHeight

    return new Promise((resolve) => {
      pica
        .resize(img, canvas)
        .then((result) => pica.toBlob(result, file.type, 1.0))
        .then((blob) => {
          resolve(new File([blob], file.name, { type: file.type }))
        })
    })
  }

  useEffect(() => {
    if (!files.length) return

    files.forEach((file) => {
      if (product && imageUrl?.length + files.length > globalSetting?.number_of_image_per_product) {
        return notifyError(`Maximum ${globalSetting?.number_of_image_per_product} images allowed!`)
      }

      setLoading(true)
      setError('Uploading...')

      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', import.meta.env.VITE_APP_CLOUDINARY_UPLOAD_PRESET)
      formData.append('folder', folder)

      axios
        .post(import.meta.env.VITE_APP_CLOUDINARY_URL, formData)
        .then((res) => {
          notifySuccess('Uploaded!')
          if (product) {
            setImageUrl((prev) => [...prev, res.data.secure_url])
          } else {
            setImageUrl(res.data.secure_url)
          }
        })
        .catch(() => notifyError('Upload failed'))
        .finally(() => {
          setLoading(false)
          setError('')
        })
    })
  }, [files])

  // cleanup preview
  useEffect(
    () => () => {
      files.forEach((file) => URL.revokeObjectURL(file.preview))
    },
    [files],
  )

  const handleRemoveImage = (img) => {
    if (product) {
      setImageUrl((prev) => prev.filter((i) => i !== img))
    } else {
      setImageUrl('')
    }
  }

  const thumbs = files.map((file) => (
    <img key={file.name} className="w-24 h-24 object-cover rounded border" src={file.preview} />
  ))

  return (
    <div className="w-full text-center">
      {/* DROP ZONE */}
      <div {...getRootProps()} className="border-2 border-dashed rounded-md p-6 cursor-pointer">
        <input {...getInputProps()} />
        <FiUploadCloud className="text-3xl mx-auto text-[#2A835F]" />
        <p className="text-sm mt-2">{t('DragYourImage')}</p>
        <em className="text-xs text-gray-400">{t('imageFormat')}</em>
      </div>

      {/* STATUS */}
      {loading && <p className="text-[#2A835F]">{err}</p>}

      {/* PREVIEW */}
      <div className="mt-4 flex gap-2 flex-wrap justify-center">
        {product ? (
          <DndProvider backend={HTML5Backend}>
            <Container
              setImageUrl={setImageUrl}
              imageUrl={imageUrl}
              handleRemoveImage={handleRemoveImage}
            />
          </DndProvider>
        ) : imageUrl ? (
          <div className="relative">
            <img src={imageUrl} className="w-24 h-24 object-cover rounded border" alt="" />
            <button
              onClick={() => handleRemoveImage(imageUrl)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
            >
              <FiXCircle />
            </button>
          </div>
        ) : (
          thumbs
        )}
      </div>
    </div>
  )
}

export default Uploader
