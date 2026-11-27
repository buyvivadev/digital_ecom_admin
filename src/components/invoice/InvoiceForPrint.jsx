import dayjs from 'dayjs'
import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { currencyMap } from '@/utils/currency'

import { Table, TableBody, TableCell, TableContainer, TableHeader, TableRow } from '../ui/table'
import { Card } from '../ui/card'

const InvoiceForPrint = ({ data, printRef, globalSetting }) => {
  const { t } = useTranslation()

  const currency = currencyMap[globalSetting?.default_currency] || '฿'

  const getSafeTitle = (title) => {
    if (typeof title === 'string') return title.substring(0, 15)

    if (typeof title === 'object' && title !== null) {
      const text = title.en || title.th || Object.values(title)[0]
      return typeof text === 'string' ? text.substring(0, 15) : ''
    }

    return ''
  }

  return (
    <div ref={printRef} className="p-4">
      {Array.isArray(data) ? (
        data?.map((or, i) => (
          <div className="mb-8" key={i + 1}>
            {globalSetting?.logo && (
              <img className="flex mx-auto" src={globalSetting?.logo} alt="" width={50} />
            )}

            <div className="my-1">
              <div className="flex justify-center">
                <h1 className="font-bold text-xl">{globalSetting?.company_name}</h1>
              </div>

              <Card className="flex flex-col justify-center text-center">
                <span>{globalSetting?.address}</span>
                <span>{globalSetting?.contact}</span>
                {globalSetting?.web_site}
                <br />
                {globalSetting?.email}
              </Card>
            </div>

            <TableContainer className="my-4 rounded-b-lg">
              <Table>
                <TableHeader>
                  <tr>
                    <TableCell>{t('Item')}</TableCell>
                    <TableCell className="text-center">{t('QTY')}</TableCell>
                    <TableCell className="text-right">{t('Amount')}</TableCell>
                  </tr>
                </TableHeader>

                <TableBody>
                  {or?.cart?.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell>{getSafeTitle(item.title)}</TableCell>

                      <TableCell className="text-center">{item.quantity}</TableCell>

                      <TableCell className="text-right">
                        {(item.price * item.quantity).toFixed(2)}
                        {currency}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Card>
              <div className="flex justify-between mt-2">
                <div>
                  <p>
                    {t('Paymentmethod')} : {or.paymentMethod}
                  </p>

                  <p>
                    {t('NoofItems')} : {or?.cart?.length}
                  </p>

                  <p>
                    {t('BillNo')} : {or?.invoice}
                  </p>

                  <p>
                    {t('Date')} : {dayjs(new Date()).format('MM/D/YYYY')}
                  </p>
                </div>

                <div>
                  <p>
                    {t('Total')} :{parseFloat(or?.total).toFixed(2)}
                    {currency}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        ))
      ) : (
        <Fragment>
          <TableContainer>
            <Table>
              <TableBody>
                {data?.cart?.map((item, i) => (
                  <TableRow key={i}>
                    <TableCell>{getSafeTitle(item.title)}</TableCell>

                    <TableCell className="text-center">{item.quantity}</TableCell>

                    <TableCell className="text-right">
                      {(item.price * item.quantity).toFixed(2)}
                      {currency}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Fragment>
      )}
    </div>
  )
}

export default InvoiceForPrint
