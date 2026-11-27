// components/invoice/InvoicePDF.js
import React from 'react'
import { formatThai } from '@/utils/thaiTime'
import { Document, Page, Text, View, Image, StyleSheet, Font } from '@react-pdf/renderer'
import { createTw } from 'react-pdf-tailwind'
import { currencyMap } from '@/utils/currency'
import logoDark_M from '@/assets/img/logo/default-logo.png'

Font.register({
  family: 'Sarabun',
  fonts: [
    { src: '/fonts/Sarabun-Regular.ttf' },
    { src: '/fonts/Sarabun-Bold.ttf', fontWeight: 'bold' },
  ],
})

const tw = createTw({
  theme: {
    extend: {
      colors: {
        primary: '#2A835F',
        primaryLight: '#8BBB92',
        accent: '#8BBB92',
        soft: '#F4F1FC',
        light: '#f8f9fa',
        dark: '#212529',
        muted: '#6b7280',
      },
      fontSize: {
        xs: '10px',
        sm: '12px',
        base: '14px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
      },
    },
  },
})

const STATUS_COLORS = {
  pending: '#f97316',
  processing: '#2A835F',
  delivered: '#22c55e',
  cancel: '#ef4444',
}

const getStatusColor = (status) => STATUS_COLORS[(status || '').toLowerCase()] || '#f97316'

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Sarabun',
    backgroundColor: '#ffffff',
  },
  statusBadge: {
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 15,
  },
  tableHeader: {
    backgroundColor: '#F4F1FC',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tableRow: {
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  summaryCard: {
    backgroundColor: '#F4F1FC',
    borderRadius: 8,
    padding: 20,
  },
  col1: { width: '8%' },
  col2: { width: '47%' },
  col3: { width: '15%' },
  col4: { width: '15%' },
  col5: { width: '15%' },
})

const InvoicePDF = ({ data, globalSetting }) => {
  const currency = currencyMap[globalSetting?.default_currency] || '฿'
  const getNumberTwo = (num) => (!num ? '0.00' : Number(num).toFixed(2))
  // react-pdf draws PNG/JPG only: use the uploaded logo when it is one
  const logoSrc = /\.(png|jpe?g)(\?|$)/i.test(globalSetting?.logo || '') ? globalSetting.logo : logoDark_M

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={tw('flex flex-row justify-between items-start mb-8')}>
          <View>
            <Text style={tw('text-2xl font-bold text-dark uppercase tracking-wider')}>Invoice</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(data?.status) }]}>
              <Text style={tw('text-white text-xs font-bold capitalize')}>
                {data?.status || 'Pending'}
              </Text>
            </View>
          </View>

          <View style={tw('text-right')}>
            <Image src={logoSrc} style={tw('w-40 h-auto mb-2 ml-auto')} />
            <Text style={tw('text-xs text-muted')}>{globalSetting?.email}</Text>
          </View>
        </View>

        {/* Date / Invoice No / Invoice To */}
        <View style={tw('flex flex-row justify-between mb-6')}>
          <View style={tw('w-1/3')}>
            <Text style={tw('text-xs font-bold text-muted uppercase mb-1')}>Date</Text>
            <Text style={tw('text-sm text-dark')}>
              {formatThai(data?.createdAt, 'DD/MM/YYYY')}
            </Text>
          </View>

          <View style={tw('w-1/3')}>
            <Text style={tw('text-xs font-bold text-muted uppercase mb-1')}>เลขที่ใบเสร็จ</Text>
            <Text style={tw('text-sm text-dark')}>#{data?.invoice}</Text>
          </View>

          <View style={tw('w-1/3 text-right')}>
            <Text style={tw('text-xs font-bold text-muted uppercase mb-1')}>ใบเสร็จ</Text>
            <Text style={tw('text-sm text-dark')}>{data?.user_info?.name}</Text>
            <Text style={tw('text-sm text-muted')}>
              {data?.user_info?.email} {data?.user_info?.contact}
            </Text>
            <Text style={tw('text-sm text-muted')}>{data?.user_info?.address}</Text>
            <Text style={tw('text-sm text-muted')}>
              {[data?.user_info?.area, data?.user_info?.city, data?.user_info?.country]
                .filter(Boolean)
                .join(', ')}{' '}
              {data?.user_info?.zipCode}
            </Text>
          </View>
        </View>

        {/* Table */}
        <View style={tw('mb-6')}>
          <View style={[tw('flex flex-row py-3 px-4'), styles.tableHeader]}>
            <View style={styles.col1}>
              <Text style={tw('text-xs font-bold text-dark uppercase')}>ลำดับที่</Text>
            </View>
            <View style={styles.col2}>
              <Text style={tw('text-xs font-bold text-dark uppercase')}>รายการสินค้า</Text>
            </View>
            <View style={[styles.col3, tw('text-center')]}>
              <Text style={tw('text-xs font-bold text-dark uppercase')}>จำนวน</Text>
            </View>
            <View style={[styles.col4, tw('text-center')]}>
              <Text style={tw('text-xs font-bold text-dark uppercase')}>ราคาสินค้า</Text>
            </View>
            <View style={[styles.col5, tw('text-right')]}>
              <Text style={tw('text-xs font-bold text-dark uppercase')}>จำนวนเงิน</Text>
            </View>
          </View>

          {data.cart?.map((item, index) => (
            <View style={[tw('flex flex-row py-3 px-4'), styles.tableRow]} key={index}>
              <View style={styles.col1}>
                <Text style={tw('text-sm text-muted')}>{index + 1}</Text>
              </View>
              <View style={styles.col2}>
                <Text style={tw('text-sm text-dark font-semibold')}>{item.title}</Text>
              </View>
              <View style={[styles.col3, tw('text-center')]}>
                <Text style={tw('text-sm font-bold text-dark')}>{item.quantity}</Text>
              </View>
              <View style={[styles.col4, tw('text-center')]}>
                <Text style={tw('text-sm font-bold text-dark')}>
                  {getNumberTwo(item.price)}
                  {currency}
                </Text>
              </View>
              <View style={[styles.col5, tw('text-right')]}>
                <Text style={tw('text-sm font-bold text-primary')}>
                  {getNumberTwo(item.price * item.quantity)}
                  {currency}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Summary */}
        <View style={[styles.summaryCard, tw('flex flex-row justify-between')]}>
          <View>
            <Text style={tw('text-xs font-bold text-muted uppercase mb-1')}>วิธีการชำระเงิน</Text>
            <Text style={tw('text-sm font-semibold text-dark')}>{data?.paymentMethod || '-'}</Text>
          </View>

          <View>
            <Text style={tw('text-xs font-bold text-muted uppercase mb-1')}>ค่าจัดส่ง</Text>
            <Text style={tw('text-sm font-semibold text-dark')}>
              {getNumberTwo(data?.shippingCost)}
              {currency}
            </Text>
          </View>

          <View>
            <Text style={tw('text-xs font-bold text-muted uppercase mb-1')}>ส่วนลด</Text>
            <Text style={tw('text-sm font-semibold text-dark')}>
              {getNumberTwo(data?.discount)}
              {currency}
            </Text>
          </View>

          <View>
            <Text style={tw('text-xs font-bold text-muted uppercase mb-1')}>ยอดรวม</Text>
            <Text style={tw('text-lg font-bold text-primary')}>
              {getNumberTwo(data?.total)}
              {currency}
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  )
}

export default InvoicePDF
