import { useRef, useState } from 'react'
import axios from 'axios'
import { FiTrash2, FiUploadCloud } from 'react-icons/fi'

import DigitalServices from '@/services/DigitalServices'
import { notifyError } from '@/utils/toast'
import useUtilsFunction from '@/hooks/useUtilsFunction'

// Key that identifies a variant: sorted attribute value ids joined by ",".
// Must match the key the API webhook builds from the customer's chosen options.
const isObjectId = (v) => typeof v === 'string' && /^[a-f0-9]{24}$/i.test(v)
export const getVariantKey = (variant) =>
  Object.entries(variant || {})
    .filter(([key, value]) => isObjectId(key) && isObjectId(value))
    .map(([, value]) => value)
    .sort()
    .join(',')

// true  = admin pastes share links (OneDrive...), the shop sends them after payment
// false = admin uploads the files to Cloudinary (the original way, kept for later)
const USE_LINKS = true

export const isHttpsUrl = (value) => {
  try {
    return new URL(String(value).trim()).protocol === 'https:'
  } catch (e) {
    return false
  }
}

const formatBytes = (bytes) => {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const DigitalFiles = ({
  isDigital,
  setIsDigital,
  assets,
  setAssets,
  variants,
  variantTitle,
  isCombination,
}) => {
  const { showingTranslateValue } = useUtilsFunction()
  const [uploadingKey, setUploadingKey] = useState(null)
  const inputRefs = useRef({})

  const variantLabel = (variant, index) => {
    const label = (variantTitle || [])
      .map((att) => {
        const name = att?.variants?.find((v) => v._id === variant[att?._id])?.name
        return name ? showingTranslateValue(name) : null
      })
      .filter(Boolean)
      .join(' ')
    return label || `ตัวเลือก ${index + 1}`
  }

  // one row for the product itself, or one per variant when the product has variants
  const rows =
    isCombination && variants?.length > 0
      ? variants.map((v, i) => ({ key: getVariantKey(v), label: variantLabel(v, i) }))
      : [{ key: '', label: 'ไฟล์ของสินค้า' }]

  const uploadFiles = async (rowKey, fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    setUploadingKey(rowKey)
    try {
      const uploaded = []
      for (const file of files) {
        const sig = await DigitalServices.getUploadSignature()
        const form = new FormData()
        form.append('file', file)
        form.append('api_key', sig.apiKey)
        form.append('timestamp', sig.timestamp)
        form.append('signature', sig.signature)
        form.append('folder', sig.folder)
        form.append('type', sig.type)
        const res = await axios.post(
          `https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`,
          form,
        )
        uploaded.push({
          name: file.name,
          publicId: res.data.public_id,
          resourceType: res.data.resource_type,
          format: res.data.format || '',
          bytes: res.data.bytes || file.size,
        })
      }
      setAssets((prev) => ({ ...prev, [rowKey]: [...(prev[rowKey] || []), ...uploaded] }))
    } catch (err) {
      notifyError(err?.response?.data?.error?.message || err?.response?.data?.message || err.message)
    } finally {
      setUploadingKey(null)
      if (inputRefs.current[rowKey]) inputRefs.current[rowKey].value = ''
    }
  }

  const removeFile = (rowKey, index) =>
    setAssets((prev) => ({ ...prev, [rowKey]: (prev[rowKey] || []).filter((_, i) => i !== index) }))

  // ---- link mode: exactly one link per row; the button text in the e-mail is the row name ----
  const setSingleLink = (row, value) =>
    setAssets((prev) => ({
      ...prev,
      [row.key]: value ? [{ name: row.key ? row.label : 'ไฟล์ของคุณ', url: value }] : [],
    }))

  const addLink = (rowKey) =>
    setAssets((prev) => ({ ...prev, [rowKey]: [...(prev[rowKey] || []), { name: '', url: '' }] }))

  const changeLink = (rowKey, index, field, value) =>
    setAssets((prev) => ({
      ...prev,
      [rowKey]: (prev[rowKey] || []).map((f, i) => (i === index ? { ...f, [field]: value } : f)),
    }))

  return (
    <div className="mb-6 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
      <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
        <input
          type="checkbox"
          checked={!!isDigital}
          onChange={(e) => setIsDigital(e.target.checked)}
          className="h-4 w-4"
        />
        สินค้าดิจิทัล (ส่งลิงก์ดาวน์โหลดทางอีเมลหลังชำระเงิน)
      </label>

      {isDigital && (
        <div className="mt-4 space-y-4">
          <p className="text-xs text-gray-500">
            {USE_LINKS}
          </p>

          {rows.map((row) => (
            <div key={row.key || 'product'} className="rounded-md bg-gray-50 p-3 dark:bg-gray-800">
              {USE_LINKS ? (
                <>
                  {/* one link per product / variant. Several files? Put them in one ZIP and paste the ZIP link. */}
                  <label className="mb-2 block text-sm font-medium">{row.label}</label>
                  <input
                    type="url"
                    value={(assets[row.key] || [])[0]?.url || ''}
                    onChange={(e) => setSingleLink(row, e.target.value)}
                    placeholder="วางลิงก์ดาวน์โหลด https://..."
                    className="h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-600"
                  />
                  {(assets[row.key] || [])[0]?.url && !isHttpsUrl((assets[row.key] || [])[0].url) && (
                    <p className="mt-1 text-[11px] text-red-500">ลิงก์ต้องขึ้นต้นด้วย https://</p>
                  )}
                  {!(assets[row.key] || [])[0]?.url && (
                    <p className="mt-1 text-[11px] text-amber-600">
                      ยังไม่ได้ใส่ลิงก์ ลูกค้าที่ซื้อจะไม่ได้รับไฟล์
                    </p>
                  )}
                </>
              ) : (
                <>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium">{row.label}</span>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs text-white hover:bg-emerald-700">
                  <FiUploadCloud />
                  {uploadingKey === row.key ? 'Uploading…' : 'Add file(s)'}
                  <input
                    ref={(el) => (inputRefs.current[row.key] = el)}
                    type="file"
                    multiple
                    className="hidden"
                    disabled={uploadingKey !== null}
                    onChange={(e) => uploadFiles(row.key, e.target.files)}
                  />
                </label>
              </div>

              {(assets[row.key] || []).length === 0 ? (
                <p className="text-xs text-gray-400">No file yet</p>
              ) : (
                <ul className="space-y-1">
                  {(assets[row.key] || []).map((f, i) => (
                    <li key={f.publicId} className="flex items-center justify-between text-xs">
                      <span className="truncate">
                        {f.name} <span className="text-gray-400">{formatBytes(f.bytes)}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFile(row.key, i)}
                        className="ml-3 text-red-500"
                        aria-label="remove file"
                      >
                        <FiTrash2 />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default DigitalFiles
