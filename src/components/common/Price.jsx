import useGlobalSetting from '@/hooks/useGlobalSetting'

const Price = ({ product, price }) => {
  const { data } = useGlobalSetting()

  const currency = data?.default_currency || '฿'

  return (
    <div className="font-serif product-price font-bold dark:text-gray-400">
      {currency}
      {price ? Number(price).toFixed(2) : Number(product?.prices?.originalPriceWithTax).toFixed(2)}
    </div>
  )
}

export default Price
