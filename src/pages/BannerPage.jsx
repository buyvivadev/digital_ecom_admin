import React, { useState, useEffect, useContext } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import PageTitle from '@/components/Typography/PageTitle'
import { SidebarContext } from '@/context/SidebarContext'
import { FiPlus, FiTrash2 } from 'react-icons/fi'
import { notifyError, notifySuccess } from '@/utils/toast'

import Uploader from '@/components/image-uploader/Uploader'

const BannerPage = () => {
  const { t } = useContext(SidebarContext)

  const [imageUrl, setImageUrl] = useState([])
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)

  const [deleteId, setDeleteId] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [visible, setVisible] = useState(false)

  const fetchBanners = async () => {
    try {
      setFetching(true)
      const res = await fetch(`${import.meta.env.VITE_APP_API_BASE_URL}/banners`)
      const data = await res.json()
      setBanners(data)
    } catch (err) {
      console.log(err)
      notifyError('Failed to load banners')
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    fetchBanners()
  }, [])

  const handleAddBanner = async () => {
    if (!imageUrl.length) {
      return notifyError('Please upload your image first.')
    }

    if (banners.length >= 5) {
      return notifyError('Maximum 5 banners allowed')
    }

    try {
      setLoading(true)

      const res = await fetch(`${import.meta.env.VITE_APP_API_BASE_URL}/banners`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageUrl[0],
          type: 'none',
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        notifyError(err.message || 'Upload failed')
        return
      }

      notifySuccess('Banner uploaded successfully')

      setImageUrl([])
      fetchBanners()
    } catch (err) {
      console.log(err)
      notifyError('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleModalOpen = (id) => {
    setDeleteId(id)
    setShowModal(true)

    setTimeout(() => setVisible(true), 10)
  }

  const handleCloseModal = () => {
    setVisible(false)

    setTimeout(() => {
      setShowModal(false)
      setDeleteId(null)
    }, 200)
  }

  const handleDelete = async () => {
    try {
      setBanners((prev) => prev.filter((b) => b._id !== deleteId))

      const res = await fetch(`${import.meta.env.VITE_APP_API_BASE_URL}/banners/${deleteId}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        notifyError('Delete failed')
        return
      }

      notifySuccess('Deleted successfully')
    } catch (err) {
      console.log(err)
      notifyError('Something went wrong')
    } finally {
      handleCloseModal()
    }
  }

  return (
    <>
      {/* HEADER */}
      <div className="flex justify-between items-center py-6">
        <div>
          <PageTitle>Banner Management</PageTitle>
          <p className="text-sm text-gray-500">Manage homepage banners</p>
        </div>
      </div>

      {/* UPLOAD */}
      <Card className="mb-6 shadow-md border border-gray-200">
        <CardContent className="p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Upload Banner</h2>
            <p className="text-sm text-gray-500">Recommended size: 850 x 350 px</p>
          </div>

          <Uploader
            product
            folder="banner"
            imageUrl={imageUrl}
            setImageUrl={setImageUrl}
            targetWidth={850}
            targetHeight={350}
          />

          <div className="flex justify-end mt-6">
            <Button
              onClick={handleAddBanner}
              disabled={loading}
              className="flex items-center gap-2 "
            >
              {loading ? 'Uploading...' : 'Add Banner'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* LIST */}
      <Card>
        <CardContent className="p-5">
          {fetching ? (
            <p className="text-gray-500">Loading...</p>
          ) : banners.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <p className="text-lg font-medium">No banners yet</p>
              <p className="text-sm">Upload your first banner to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
              {banners.map((banner) => (
                <div
                  key={banner._id}
                  className="relative group rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition"
                >
                  <img
                    src={banner.image}
                    className="w-full h-40 object-cover group-hover:scale-105 transition"
                  />

                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition"></div>

                  <button
                    onClick={() => handleModalOpen(banner._id)}
                    className="
                      absolute top-2 right-2
                      flex items-center justify-center
                      w-9 h-9 rounded-full
                      bg-white/90 backdrop-blur shadow-md
                      text-red-500
                      transition-all duration-200
                      hover:bg-red-500 hover:text-white hover:scale-110
                      active:scale-95
                      opacity-0 group-hover:opacity-100
                    "
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* MODAL */}
      {showModal && (
        <div
          className={`
            fixed inset-0 z-50 flex items-center justify-center px-4
            bg-black/40 transition-opacity duration-200
            ${visible ? 'opacity-100' : 'opacity-0'}
          `}
          onClick={handleCloseModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`
              bg-white rounded-xl p-6 w-full max-w-md shadow-lg
              transform transition-all duration-200
              ${visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}
            `}
          >
            <h2 className="text-lg font-semibold mb-2 text-center">Delete Banner</h2>

            <p className="text-sm text-gray-500 mb-6 text-center">
              Are you sure you want to delete this banner?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 active:scale-95 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default BannerPage
