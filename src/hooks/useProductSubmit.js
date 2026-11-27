import combinate from 'combinate'
import { useContext, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation } from 'react-router-dom'
import swal from 'sweetalert'

//internal import
import useAsync from '@/hooks/useAsync'
import useUtilsFunction from './useUtilsFunction'
import { SidebarContext } from '@/context/SidebarContext'
import AttributeServices from '@/services/AttributeServices'
import ProductServices from '@/services/ProductServices'
import DigitalServices from '@/services/DigitalServices'
import { getVariantKey, isHttpsUrl } from '@/components/product/DigitalFiles'
import { notifyError, notifySuccess } from '@/utils/toast'
import useTranslationValue from './useTranslationValue'
import { useAction } from '@/context/ActionContext'

const useProductSubmit = (id) => {
  const location = useLocation()
  const { setIsUpdate, lang } = useContext(SidebarContext)

  const { openDrawer, closeDrawer } = useAction()

  const { data: attribue } = useAsync(AttributeServices.getShowingAttributes)

  // react ref
  const resetRef = useRef([])
  const resetRefTwo = useRef('')

  // react hook
  const [imageUrl, setImageUrl] = useState([])
  const [tag, setTag] = useState([])
  const [values, setValues] = useState({})
  let [variants, setVariants] = useState([])
  const [variant, setVariant] = useState([])
  const [totalStock, setTotalStock] = useState(0)
  const [quantity, setQuantity] = useState(0)

  const [originalPrice, setOriginalPrice] = useState(0)
  const [price, setPrice] = useState(0)
  const [sku, setSku] = useState('')
  const [barcode, setBarcode] = useState('')
  const [isBasicComplete, setIsBasicComplete] = useState(false)
  const [tapValue, setTapValue] = useState('Basic Info')
  const [isCombination, setIsCombination] = useState(false)
  const [attTitle, setAttTitle] = useState([])
  const [variantTitle, setVariantTitle] = useState([])
  const [attributes, setAttributes] = useState([])
  const [productId, setProductId] = useState('')
  const [updatedId, setUpdatedId] = useState(id)
  const [imgId, setImgId] = useState('')
  const [isBulkUpdate, setIsBulkUpdate] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState([])
  const [defaultCategory, setDefaultCategory] = useState([])
  const [resData, setResData] = useState({})
  const [language, setLanguage] = useState('en')
  const [openModal, setOpenModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [slug, setSlug] = useState('')
  const [isDigital, setIsDigital] = useState(false)
  const [digitalAssets, setDigitalAssets] = useState({}) // { [variantKey]: files[] }

  const { handlerTextTranslateHandler } = useTranslationValue()
  const { showingTranslateValue, getNumber, getNumberTwo } = useUtilsFunction()

  // handle click
  const onCloseModal = () => setOpenModal(false)
  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm()

  // On Submit
  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true)

      if (!imageUrl?.length) {
        setIsSubmitting(false)
        return notifyError('Image is required!')
      }

      if (!data?.title?.en?.trim()) {
        setIsSubmitting(false)
        return notifyError('Title EN required!')
      }

      const titleTH = data?.title?.th?.trim() || data.title.en.trim()
      const descTH = data?.description?.th || data.description?.en || ''

      const priceNum = Number(data.price)
      const originalPriceNum = Number(data.originalPrice)

      if (originalPriceNum < priceNum) {
        setIsSubmitting(false)
        return notifyError('Original price must be >= sale price!')
      }

      if (!defaultCategory?.[0]) {
        setIsSubmitting(false)
        return notifyError('Default Category is required!')
      }

      const updatedVariants = (variants || []).map((v) => ({
        ...v,
        price: getNumberTwo(v?.price),
        originalPrice: getNumberTwo(v?.originalPrice),
        discount: getNumberTwo(v?.discount),
        quantity: Number(v?.quantity || 0),
      }))

      const sku =
        data.sku ||
        'SKU-' +
          data.title.en
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, '')
            .slice(0, 6) +
          '-' +
          Date.now().toString().slice(-4)

      // digital products: every pasted link must be a valid https link (blank rows are ignored)
      if (isDigital) {
        const badLink = Object.values(digitalAssets)
          .flat()
          .find((f) => f && !f.publicId && String(f.url || '').trim() && !isHttpsUrl(f.url))
        if (badLink) {
          setIsSubmitting(false)
          return notifyError('ลิงก์สินค้าดิจิทัลต้องขึ้นต้นด้วย https://')
        }
      }

      const barcode = data.barcode || Date.now().toString()

      const productData = {
        productId: productId,

        sku,
        barcode,

        title: {
          th: titleTH,
          en: data.title.en.trim(),
        },

        description: {
          th: descTH,
          en: data.description?.en || '',
        },

        slug:
          (data.slug && data.slug.replace(/-/g, '') ? data.slug : '') ||
          // a title with no a-z/0-9 (e.g. Thai only) would become "-" and clash with the next such product
          (data.title.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') ||
            `product-${Date.now().toString(36)}`),

        categories: selectedCategory.map((item) => item._id),
        category: defaultCategory[0]._id,

        image: imageUrl,

        stock: updatedVariants.length < 1 ? data.stock : Number(totalStock),

        tag: JSON.stringify(tag),

        prices: {
          price: getNumber(priceNum),
          originalPrice: getNumberTwo(originalPriceNum),
          discount: originalPriceNum - priceNum,
        },

        isDigital,

        isCombination: updatedVariants.length > 0 ? isCombination : false,
        variants: isCombination ? updatedVariants : [],
      }

      let savedProductId = updatedId
      if (updatedId) {
        const res = await ProductServices.updateProduct(updatedId, productData)
        if (res) notifySuccess(res.message)
      } else {
        const res = await ProductServices.addProduct(productData)
        savedProductId = res?._id
        if (res) notifySuccess('Product Added Successfully!')
      }

      // digital files live in their own collection (never in the public product data)
      if (isDigital && savedProductId) {
        const validKeys = new Set(
          isCombination && updatedVariants.length > 0
            ? updatedVariants.map((v) => getVariantKey(v))
            : [''],
        )
        const assets = Object.entries(digitalAssets)
          .map(([variantKey, files]) => [
            variantKey,
            // drop blank link rows, trim what is left
            (files || [])
              .filter((f) => f && (f.publicId || String(f.url || '').trim()))
              .map((f) => ({ ...f, name: String(f.name || '').trim() || 'ดาวน์โหลด', url: String(f.url || '').trim() })),
          ])
          .filter(([key, files]) => validKeys.has(key) && files.length)
          .map(([variantKey, files]) => ({ variantKey, files }))
        await DigitalServices.saveAssets(savedProductId, assets)
      }

      setIsUpdate(true)
      setIsSubmitting(false)
      closeDrawer()
    } catch (err) {
      setIsSubmitting(false)
      notifyError(err?.response?.data?.message || err?.message)
    }
  }

  useEffect(() => {
    if (!id) {
      setSlug('')
      setLanguage(lang)
      setValue('language', lang) //  fix

      handleProductTap('Basic Info', true)
      setResData({})

      setValue('sku', '')

      // nested
      setValue('title.en', '')
      setValue('title.th', '')

      setValue('description.en', '')
      setValue('description.th', '')

      setValue('slug', '')

      // fix undefined
      setValue('quantity', 0)
      setValue('stock', 0)
      setValue('originalPrice', 0)
      setValue('price', 0)
      setValue('barcode', '')
      setValue('productId', '')

      setProductId('')
      setIsDigital(false)
      setDigitalAssets({})
      setImageUrl([])
      setTag([])
      setVariants([])
      setVariant([])
      setValues({})
      setTotalStock(0)
      setSelectedCategory([])
      setDefaultCategory([])

      if (location.pathname === '/products') {
        resetRefTwo?.current?.resetSelectedValues()
      }

      clearErrors('sku')

      // nested errors
      clearErrors('title.en')
      clearErrors('title.th')

      clearErrors('description.en')
      clearErrors('description.th')

      clearErrors('slug')
      clearErrors('stock')
      clearErrors('quantity')
      clearErrors('barcode')

      setValue('costPrice', 0)

      setIsCombination(false)
      setIsBasicComplete(false)
      setIsSubmitting(false)
      setAttributes([])

      setUpdatedId()
      return
    } else {
      handleProductTap('Basic Info', true)
    }
  }, [lang, id, setValue, clearErrors, openDrawer, location.pathname])

  useEffect(() => {
    if (id) {
      setIsBasicComplete(true)
      ;(async () => {
        try {
          const res = await ProductServices.getProductById(id)

          if (res) {
            setResData(res)
            setSlug(res.slug)
            setUpdatedId(res._id)
            reset({
              'title.en': res.title?.en || '',
              'title.th': res.title?.th || '',
              'description.en': res.description?.en || '',
              'description.th': res.description?.th || '',
              slug: res.slug,
              sku: res.sku,
              barcode: res.barcode,
              stock: res.stock,
              price: res?.prices?.price,
              originalPrice: res?.prices?.originalPrice,
              show: res.show,
              productId: res.productId,
            })

            setProductId(res.productId ? res.productId : res._id)
            setBarcode(res.barcode)
            setSku(res.sku)

            const categories = res.categories.map((category) => ({
              ...category,
              name: showingTranslateValue(category?.name, lang),
            }))

            const defaultCat = {
              ...res.category,
              name: showingTranslateValue(res?.category?.name, lang),
            }

            setSelectedCategory(categories)
            setDefaultCategory([defaultCat])

            setTag(res.tag ? JSON.parse(res.tag) : [])

            setImageUrl(res.image)
            setVariants(res.variants)
            setIsCombination(res.isCombination)
            setIsDigital(!!res.isDigital)
            if (res.isDigital) {
              DigitalServices.getAssets(res._id)
                .then((list) => {
                  const map = {}
                  ;(list || []).forEach((a) => (map[a.variantKey || ''] = a.files || []))
                  setDigitalAssets(map)
                })
                .catch(() => setDigitalAssets({}))
            } else {
              setDigitalAssets({})
            }
            setQuantity(res?.stock)
            setTotalStock(res.stock)
            setOriginalPrice(res?.prices?.originalPrice)
            setPrice(res?.prices?.price)
          }
        } catch (err) {
          notifyError(err?.response?.data?.message || err?.message)
        }
      })()
    }
  }, [id])

  //for filter related attribute and extras for every product which need to update
  useEffect(() => {
    const result = attribue
      ?.filter((att) => att.option !== 'Checkbox')
      .map((v) => ({
        label: showingTranslateValue(v?.title, lang),
        value: showingTranslateValue(v?.title, lang),
      }))

    setAttTitle([...result])

    const res = Object?.keys(Object.assign({}, ...(variants || []))) // ✅ fix
    const varTitle = attribue?.filter((att) => res.includes(att._id))

    if (variants?.length > 0) {
      const totalStock = variants.reduce((pre, acc) => pre + acc.quantity, 0)
      setTotalStock(Number(totalStock))
    }

    setVariantTitle(varTitle)
  }, [attribue, variants, language, lang])

  //for adding attribute values
  const handleAddAtt = (v, el) => {
    const result = attribue.filter((att) => {
      const attribueTItle = showingTranslateValue(att?.title, lang)
      return v.some((item) => item.label === attribueTItle)
    })

    const attributeArray = result.map((value) => {
      const attributeTitle = showingTranslateValue(value?.title, lang)
      return {
        ...value,
        label: attributeTitle,
        value: attributeTitle,
      }
    })

    setAttributes(attributeArray)
  }

  const generateVariantSku = (baseSku, index) => {
    if (!baseSku) return `SKU-${index + 1}`

    return `${baseSku}-${String(index + 1).padStart(3, '0')}`
  }

  //generate all combination combination
  const handleGenerateCombination = () => {
    if (Object.keys(values).length === 0) {
      return notifyError('Please select a variant first!')
    }

    const result = variants.filter(
      ({ originalPrice, discount, price, quantity, barcode, sku, productId, image, ...rest }) =>
        JSON.stringify({ ...rest }) !== '{}',
    )

    // console.log("result", result);

    setVariants(result)

    const combo = combinate(values)

    combo.map((com, i) => {
      if (JSON.stringify(variant).includes(JSON.stringify(com))) {
        return setVariant((pre) => [...pre, com])
      } else {
        const newCom = {
          ...com,

          originalPrice: getNumberTwo(originalPrice),
          price: getNumber(price),
          quantity: Number(quantity),
          discount: Number(originalPrice - price),
          productId: productId && productId + '-' + (variants.length + i),
          barcode: barcode,
          sku: generateVariantSku(sku, variants.length + i),
          image: imageUrl[0] || '',
        }

        setVariants((pre) => [...pre, newCom])
        return setVariant((pre) => [...pre, com])
      }
    })

    setValues({})

    // resetRef?.current?.map((v, i) =>
    //   resetRef?.current[i]?.resetSelectedValues()
    // );
  }

  //for clear selected combination
  const handleClearVariant = () => {
    setVariants([])
    setVariant([])
    setValues({})
    resetRef?.current?.map(async (v, i) => await resetRef?.current[i]?.resetSelectedValues())

    // console.log('value', selectedList, removedItem, resetRef.current);
  }

  //for edit combination values
  const handleEditVariant = (variant) => {
    setTapValue('Combine')
  }

  //for remove combination values
  const handleRemoveVariant = (vari, ext) => {
    // console.log("handleRemoveVariant", vari, ext);
    swal({
      title: `Are you sure to delete this ${ext ? 'Extra' : 'combination'}!`,
      text: `(If Okay, It will be delete this ${ext ? 'Extra' : 'combination'})`,
      icon: 'warning',
      buttons: true,
      dangerMode: true,
    }).then((willDelete) => {
      if (willDelete) {
        const result = variants.filter((v) => v !== vari)
        setVariants(result)
        // console.log("result", result);
        const {
          originalPrice,
          price,
          discount,
          quantity,
          barcode,
          sku,
          productId,
          image,
          ...rest
        } = vari
        const res = variant.filter((obj) => JSON.stringify(obj) !== JSON.stringify(rest))
        setVariant(res)
        setIsBulkUpdate(true)
        // setTimeout(() => setIsBulkUpdate(false), 500);
        const timeOutId = setTimeout(() => setIsBulkUpdate(false), 500)
        return clearTimeout(timeOutId)
      }
    })
  }

  // handle notification for combination and extras
  const handleIsCombination = () => {
    if ((isCombination && variantTitle.length) > 0) {
      swal({
        title: 'Are you sure to remove combination from this product!',
        text: '(It will be delete all your combination and extras)',
        icon: 'warning',
        buttons: true,
        dangerMode: true,
      }).then((value) => {
        // console.log(value);
        if (value) {
          setIsCombination(!isCombination)
          setTapValue('Basic Info')
          setVariants([])
          setVariant([])
        }
      })
    } else {
      setIsCombination(!isCombination)
      setTapValue('Basic Info')
    }
  }

  //for select bulk action images
  const handleSelectImage = (img) => {
    if (openModal) {
      variants[imgId].image = img
      setOpenModal(false)
    }
  }

  //for select individual combination image
  const handleSelectInlineImage = (id) => {
    setImgId(id)
    setOpenModal(!openModal)
  }

  //this for variant/combination list
  const handleSkuBarcode = (value, name, id) => {
    variants[id][name] = value
  }

  const handleProductTap = (e, value, name) => {
    // console.log(e);

    if (value) {
      if (!value) return notifyError(`${'Please save product before adding combinations!'}`)
    } else {
      if (!isBasicComplete)
        return notifyError(`${'Please save product before adding combinations!'}`)
    }
    setTapValue(e)
  }

  //this one for combination list
  const handleQuantityPrice = (value, name, id, variant) => {
    // console.log(
    //   "handleQuantityPrice",
    //   "name",
    //   name,
    //   "value",
    //   value,
    //   "variant",
    //   variant
    // );
    if (name === 'originalPrice' && Number(value) < Number(variant.price)) {
      // variants[id][name] = Number(variant.originalPrice);
      notifyError('Price must be more then or equal of originalPrice!')
      setValue('originalPrice', variant.originalPrice)
      setIsBulkUpdate(true)
      const timeOutId = setTimeout(() => setIsBulkUpdate(false), 100)
      return () => clearTimeout(timeOutId)
    }
    if (name === 'price' && Number(variant.originalPrice) < Number(value)) {
      // variants[id][name] = Number(variant.originalPrice);
      notifyError('Sale Price must be less then or equal of product price!')
      setValue('price', variant.originalPrice)
      setIsBulkUpdate(true)
      const timeOutId = setTimeout(() => setIsBulkUpdate(false), 100)
      return () => clearTimeout(timeOutId)
    }
    setVariants((pre) =>
      pre.map((com, i) => {
        if (i === id) {
          const updatedCom = {
            ...com,
            [name]: Math.round(value),
          }

          if (name === 'price') {
            updatedCom.price = getNumberTwo(value)
            updatedCom.discount = Number(variant.originalPrice) - Number(value)
          }
          if (name === 'originalPrice') {
            updatedCom.originalPrice = getNumberTwo(value)
            updatedCom.discount = Number(value) - Number(variant.price)
          }

          return updatedCom
        }
        return com
      }),
    )

    const totalStock = variants.reduce((pre, acc) => Number(pre) + Number(acc.quantity), 0)
    setTotalStock(Number(totalStock))
  }

  //for change language in product drawer
  const handleSelectLanguage = (lang) => {
    console.log('language changed to:', lang)

    setLanguage(lang)
    if (Object.keys(resData).length > 0) {
      setValue('title', resData.title[lang ? lang : 'en'])
      setValue('description', resData.description[lang ? lang : 'en'])
    }
  }

  //for handle product slug
  const handleProductSlug = (value) => {
    // Thai-only titles give no a-z/0-9 -> leave the slug empty so the submit step makes a unique one
    const next = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    setValue('slug', next)
    setSlug(next)
  }

  return {
    tag,
    control,
    setTag,
    values,
    language,
    register,
    onSubmit,
    errors,
    slug,
    openModal,
    attribue,
    setValues,
    variants,
    imageUrl,
    setImageUrl,
    handleSubmit,
    isCombination,
    variantTitle,
    attributes,
    attTitle,
    handleAddAtt,
    productId,
    onCloseModal,
    isBulkUpdate,
    isSubmitting,
    tapValue,
    setTapValue,
    resetRefTwo,
    handleSkuBarcode,
    handleProductTap,
    selectedCategory,
    setSelectedCategory,
    setDefaultCategory,
    defaultCategory,
    handleProductSlug,
    handleSelectLanguage,
    handleIsCombination,
    handleEditVariant,
    handleRemoveVariant,
    handleClearVariant,
    handleQuantityPrice,
    handleSelectImage,
    handleSelectInlineImage,
    handleGenerateCombination,
    isDigital,
    setIsDigital,
    digitalAssets,
    setDigitalAssets,
  }
}

export default useProductSubmit
