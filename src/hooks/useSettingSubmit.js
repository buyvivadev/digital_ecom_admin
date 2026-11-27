import { useContext, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useQueryClient } from '@tanstack/react-query'

// internal import
import useDisableForDemo from './useDisableForDemo'
import { SidebarContext } from '@/context/SidebarContext'
import SettingServices from '@/services/SettingServices'
import { notifyError, notifySuccess } from '@/utils/toast'

const useSettingSubmit = () => {
  const { setIsUpdate } = useContext(SidebarContext)
  const queryClient = useQueryClient()

  const [isSave, setIsSave] = useState(true)
  const [enableInvoice, setEnableInvoice] = useState(false)
  const [enableGuestOrder, setEnableGuestOrder] = useState(false)
  const [logoUrl, setLogoUrl] = useState('')
  const [faviconUrl, setFaviconUrl] = useState('')
  const [isAllowAutoTranslation, setIsAllowAutoTranslation] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { handleDisableForDemo } = useDisableForDemo()

  const {
    watch,
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm()

  useEffect(() => {
    const fetchSetting = async () => {
      try {
        const res = await SettingServices.getGlobalSetting()

        const setting = res?.globalSetting || res

        if (setting) {
          setIsSave(false)

          // general
          setValue('number_of_image_per_product', setting.number_of_image_per_product)
          setValue('shop_name', setting.shop_name)
          setValue('address', setting.address)
          setValue('company_name', setting.company_name)
          setValue('vat_number', setting.vat_number)
          setValue('post_code', setting.post_code)
          setValue('contact', setting.contact)
          setValue('email', setting.email)
          setValue('tel_num', setting.tel_num || '')
          setValue('website', setting.website)
          setValue('line_id', setting.line_id || '')
          setValue('receipt_size', setting.receipt_size)
          setValue('default_language', setting.default_language)
          setValue('default_currency', setting.default_currency)
          setValue('default_time_zone', setting.default_time_zone)
          setValue('default_date_format', setting.default_date_format)
          setValue('from_email', setting.from_email)
          setValue('translation_key', setting.translation_key)

          // social icons
          setValue(
            'shipping_address_mode',
            setting?.shipping_address_mode || (setting?.shipping_address_enabled === false ? 'off' : 'auto'),
          )
          setValue('socialIcons.facebook', setting?.socialIcons?.facebook || false)
          setValue('socialIcons.x', setting?.socialIcons?.x || false)
          setValue('socialIcons.pinterest', setting?.socialIcons?.pinterest || false)
          setValue('socialIcons.linkedin', setting?.socialIcons?.linkedin || false)
          setValue('socialIcons.whatsapp', setting?.socialIcons?.whatsapp || false)
          setValue('socialIcons.tiktok', setting?.socialIcons?.tiktok || false)

          // social links
          setValue('socialLinks.facebook', setting?.socialLinks?.facebook || '')
          setValue('socialLinks.x', setting?.socialLinks?.x || '')
          setValue('socialLinks.pinterest', setting?.socialLinks?.pinterest || '')
          setValue('socialLinks.linkedin', setting?.socialLinks?.linkedin || '')
          setValue('socialLinks.whatsapp', setting?.socialLinks?.whatsapp || '')
          setValue('socialLinks.tiktok', setting?.socialLinks?.tiktok || '')

          // switches
          setEnableInvoice(setting?.email_to_customer || false)
          setEnableGuestOrder(setting?.enable_guest_order || false)
          setLogoUrl(setting?.logo || '')
          setFaviconUrl(setting?.favicon || '')
          setIsAllowAutoTranslation(setting?.allow_auto_trans || false)
        }
      } catch (err) {
        notifyError(err?.response?.data?.message || err?.message)
      }
    }

    fetchSetting()
  }, [setValue])

  //submit update setting

  const onSubmit = async (data) => {
    if (handleDisableForDemo()) return

    try {
      setIsSubmitting(true)

      const settingData = {
        name: 'globalSetting',
        setting: {
          number_of_image_per_product: data.number_of_image_per_product,
          shop_name: data.shop_name,
          address: data.address,
          company_name: data.company_name,
          vat_number: data.vat_number,
          post_code: data.post_code,
          contact: data.contact,
          email: data.email,
          tel_num: data.tel_num,
          website: data.website,
          line_id: data.line_id,
          receipt_size: data.receipt_size,
          default_language: data.default_language,
          default_currency: data.default_currency,
          default_time_zone: data.default_time_zone,
          default_date_format: data.default_date_format,
          email_to_customer: enableInvoice,
          from_email: data.from_email,
          allow_auto_trans: isAllowAutoTranslation,
          translation_key: data.translation_key,
          enable_guest_order: enableGuestOrder,
          logo: logoUrl,
          favicon: faviconUrl,

          shipping_address_mode: data?.shipping_address_mode || 'auto',
          // kept for older code: the address is asked in every mode except 'off'
          shipping_address_enabled: (data?.shipping_address_mode || 'auto') !== 'off',
          socialIcons: {
            facebook: data?.socialIcons?.facebook || false,
            x: data?.socialIcons?.x || false,
            pinterest: data?.socialIcons?.pinterest || false,
            linkedin: data?.socialIcons?.linkedin || false,
            whatsapp: data?.socialIcons?.whatsapp || false,
          },

          socialLinks: {
            facebook: data?.socialLinks?.facebook || '',
            x: data?.socialLinks?.x || '',
            pinterest: data?.socialLinks?.pinterest || '',
            linkedin: data?.socialLinks?.linkedin || '',
            whatsapp: data?.socialLinks?.whatsapp || '',
            tiktok: data?.socialLinks?.tiktok || '',
          },
        },
      }

      let res

      if (!isSave) {
        res = await SettingServices.updateGlobalSetting(settingData)
      } else {
        res = await SettingServices.addGlobalSetting(settingData)
        setIsSave(false)
      }

      if (res) {
        notifySuccess(res.message)

        await queryClient.invalidateQueries({ queryKey: ['globalSetting'] })

        setIsUpdate(true)
      }
    } catch (err) {
      notifyError(err?.response?.data?.message || err?.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    watch,
    control,
    setValue,
    errors,
    register,
    isSave,
    isSubmitting,
    onSubmit,
    handleSubmit,

    enableInvoice,
    setEnableInvoice,
    enableGuestOrder,
    setEnableGuestOrder,
    logoUrl,
    setLogoUrl,
    faviconUrl,
    setFaviconUrl,
    isAllowAutoTranslation,
    setIsAllowAutoTranslation,
  }
}

export default useSettingSubmit
