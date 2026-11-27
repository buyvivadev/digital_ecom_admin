import React, { useState, useEffect } from 'react'
import { useFooterSetting } from './useFooterSetting'

const FooterSetting = () => {
  const { footer, updateFooter, loading } = useFooterSetting()

  const [form, setForm] = useState({})

  // sync data from API → form
  useEffect(() => {
    if (footer) {
      setForm(footer)
    }
  }, [footer])

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleNestedChange = (parent, key, value) => {
    setForm((prev) => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [key]: value,
      },
    }))
  }

  const handleSubmit = async () => {
    await updateFooter(form)
    alert('Footer updated successfully')
  }

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-bold">Footer Setting</h2>

      {/* CONTACT */}
      <div className="space-y-2">
        <label className="font-medium">Bottom Contact</label>
        <input
          className="border p-2 w-full"
          value={form.bottom_contact || ''}
          onChange={(e) => handleChange('bottom_contact', e.target.value)}
        />
      </div>

      {/* SOCIAL */}
      <div className="space-y-2">
        <label className="font-medium">Facebook</label>
        <input
          className="border p-2 w-full"
          value={form.social_facebook || ''}
          onChange={(e) => handleChange('social_facebook', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label className="font-medium">Twitter</label>
        <input
          className="border p-2 w-full"
          value={form.social_twitter || ''}
          onChange={(e) => handleChange('social_twitter', e.target.value)}
        />
      </div>

      {/* BLOCK 1 */}
      <div className="border p-3 space-y-2">
        <h3 className="font-bold">Block 1 Title</h3>

        <input
          className="border p-2 w-full"
          placeholder="EN"
          value={form.block1_title?.en || ''}
          onChange={(e) => handleNestedChange('block1_title', 'en', e.target.value)}
        />

        <input
          className="border p-2 w-full"
          placeholder="DE"
          value={form.block1_title?.de || ''}
          onChange={(e) => handleNestedChange('block1_title', 'de', e.target.value)}
        />
      </div>

      {/* BUTTON */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className="bg-black text-white px-4 py-2 rounded"
      >
        {loading ? 'Saving...' : 'Save Footer'}
      </button>
    </div>
  )
}

export default FooterSetting
