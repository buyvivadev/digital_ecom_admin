import { Badge } from '@/components/ui/badge'
import { Table, TableContainer, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import React, { useContext, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'

import useAsync from '@/hooks/useAsync'
import useFilter from '@/hooks/useFilter'
import useProductSubmit from '@/hooks/useProductSubmit'
import useToggleDrawer from '@/hooks/useToggleDrawer'
import ProductServices from '@/services/ProductServices'
import useUtilsFunction from '@/hooks/useUtilsFunction'
import AttributeList from '@/components/attribute/AttributeList'
import MainDrawer from '@/components/drawer/MainDrawer'
import ProductDrawer from '@/components/drawer/ProductDrawer'
import Loading from '@/components/preloader/Loading'
import PageTitle from '@/components/Typography/PageTitle'
import { SidebarContext } from '@/context/SidebarContext'

const ProductDetails = () => {
  const { id } = useParams()
  const { t } = useTranslation()
  const { handleUpdate } = useToggleDrawer()
  const { attribue } = useProductSubmit(id)
  const [variantTitle, setVariantTitle] = useState([])
  const { lang } = useContext(SidebarContext)

  const { data, loading } = useAsync(() => ProductServices.getProductById(id))

  const { currency, showingTranslateValue, getNumberTwo } = useUtilsFunction()

  const { dataTable } = useFilter(data?.variants || [])

  // SAFE TAG
  let tags = []
  try {
    if (Array.isArray(data?.tag)) {
      tags = data.tag
    } else if (typeof data?.tag === 'string') {
      tags = JSON.parse(data.tag)
    }
  } catch {
    tags = []
  }

  //  SAFE CATEGORY
  const categoryName =
    typeof data?.category === 'object' ? showingTranslateValue(data?.category?.name) : '-'

  //  SAFE PRICE
  const price = data?.prices?.price ?? 0
  const originalPrice = data?.prices?.originalPrice ?? 0
  const discount = data?.prices?.discount ?? 0

  //  SAFE VARIANTS
  useEffect(() => {
    if (!loading && Array.isArray(data?.variants)) {
      try {
        const res = Object.keys(Object.assign({}, ...data.variants))
        const varTitle = attribue?.filter((att) => res.includes(att._id))
        setVariantTitle(varTitle || [])
      } catch {
        setVariantTitle([])
      }
    }
  }, [attribue, data?.variants, loading, lang])

  return (
    <>
      <MainDrawer product>
        <ProductDrawer id={id} />
      </MainDrawer>

      <div className="lg:flex lg:items-center lg:justify-between py-8 gap-2">
        <PageTitle>{t('ProductDetails')}</PageTitle>
      </div>

      {loading ? (
        <Loading loading={loading} />
      ) : (
        <div className="inline-block w-full">
          <div className="flex flex-col lg:flex-row w-full">
            {/* IMAGE */}
            <div className="flex justify-center">
              <img
                src={
                  data?.image?.[0] ||
                  'https://res.cloudinary.com/ahossain/image/upload/v1655097002/placeholder_kvepfp.png'
                }
                alt="product"
                className="h-64 w-64 object-contain"
              />
            </div>

            {/* DETAILS */}
            <div className="w-full p-5">
              {/* STATUS */}
              <p className="text-sm text-gray-500">
                {t('Status')}:
                {data?.status === 'show' ? (
                  <span className="text-emerald-400 ml-2">{t('ThisProductShowing')}</span>
                ) : (
                  <span className="text-red-400 ml-2">{t('ThisProductHidden')}</span>
                )}
              </p>

              {/* TITLE */}
              <h2 className="text-xl font-semibold mt-2">
                {showingTranslateValue(data?.title) || '-'}
              </h2>

              <p className="text-sm text-gray-500">
                TH: {data?.title?.th || '-'} <br />
                EN: {data?.title?.en || '-'}
              </p>

              {/* SKU */}
              <p className="text-sm mt-2">
                {t('Sku')}: {data?.sku || '-'}
              </p>

              {/* PRICE */}
              <div className="mt-3 text-xl font-bold">
                {getNumberTwo(price)}
                {currency}
                {discount > 0 && (
                  <del className="text-gray-400 ml-2 text-sm">
                    {getNumberTwo(originalPrice)}
                    {currency}
                  </del>
                )}
              </div>

              {/* STOCK */}
              <div className="mt-2">
                {data?.stock <= 0 ? (
                  <Badge variant="danger">{t('StockOut')}</Badge>
                ) : (
                  <Badge variant="success">{t('InStock')}</Badge>
                )}
                <span className="ml-3 text-sm">
                  {t('Quantity')}: {data?.stock ?? 0}
                </span>
              </div>

              {/* DESCRIPTION */}
              <div className="mt-4">
                <p>TH:</p>
                <p>{data?.description?.th || 'ไม่มีรายละเอียด'}</p>
              </div>

              <div className="mt-4">
                <p>EN:</p>
                <p>{data?.description?.en || 'No description'}</p>
              </div>

              {/* CATEGORY */}
              <div className="mt-4">
                {t('Category')}: {categoryName}
              </div>

              {/* TAG */}
              <div className="flex mt-3 flex-wrap">
                {tags.map((t, i) => (
                  <span key={i} className="bg-gray-200 mr-2 mt-2 px-2 py-1 text-xs rounded">
                    {t}
                  </span>
                ))}
              </div>

              {/* EDIT */}
              <button
                onClick={() => handleUpdate(id)}
                className="mt-5 px-4 py-2 bg-[#2A835F] text-white rounded"
              >
                {t('EditProduct')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VARIANTS */}
      {data?.isCombination && variantTitle.length > 0 && !loading && (
        <>
          <PageTitle>{t('ProductVariantList')}</PageTitle>
          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('SR')}</TableHead>
                  <TableHead>{t('Image')}</TableHead>
                  <TableHead>{t('Combination')}</TableHead>
                  <TableHead>{t('Sku')}</TableHead>
                  <TableHead>{t('Barcode')}</TableHead>
                  <TableHead>{t('OrginalPrice')}</TableHead>
                  <TableHead>{t('SalePrice')}</TableHead>
                  <TableHead>{t('Quantity')}</TableHead>
                </TableRow>
              </TableHeader>

              <AttributeList
                lang={lang}
                variants={dataTable || []}
                currency={currency}
                variantTitle={variantTitle}
              />
            </Table>
          </TableContainer>
        </>
      )}
    </>
  )
}

export default ProductDetails
