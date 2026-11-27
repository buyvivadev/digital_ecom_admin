import { TableBody, TableCell, TableRow } from '@/components/ui/table'

import { useTranslation } from 'react-i18next'
import { FiZoomIn } from 'react-icons/fi'
import { Link } from 'react-router-dom'

import { useAction } from '@/context/ActionContext'
import { notifyError } from '@/utils/toast'

//internal import
import Status from '@/components/table/Status'
import Tooltip from '@/components/tooltip/Tooltip'
import useUtilsFunction from '@/hooks/useUtilsFunction'
import PrintReceipt from '@/components/form/others/PrintReceipt'
import SelectStatus from '@/components/form/selectOption/SelectStatus'
import SelectPaymentStatus from '@/components/form/selectOption/SelectPaymentStatus'

const OrderTable = ({ orders = [], setSelectedOrder, updatedTracking = {} }) => {
  const { t } = useTranslation()
  const { showDateTimeFormat, currency, getNumberTwo } = useUtilsFunction()
  const { setOpenDrawer } = useAction()

  // Handle Tracking
  const handleTracking = (order) => {
    if (!order?.status || order.status.toLowerCase() !== 'processing') {
      notifyError('Processing status is required!')
      return
    }

    setSelectedOrder(order)
    setOpenDrawer(true)
  }

  return (
    <TableBody className="dark:bg-gray-900">
      {orders?.map((order, i) => {
        const tracking = updatedTracking?.[order?._id] ?? order?.trackingNumber

        return (
          <TableRow key={order?._id || i}>
            <TableCell>
              <span className="font-semibold uppercase text-xs">{order?.invoice}</span>
            </TableCell>

            <TableCell>
              <span className="text-sm">{showDateTimeFormat(order?.createdAt)}</span>
            </TableCell>

            <TableCell className="text-xs">
              <span className="text-sm">{order?.user_info?.name}</span>
            </TableCell>

            {/*<TableCell>
              <span className="text-sm font-semibold">
                {order?.paymentMethod}
              </span>
            </TableCell>*/}

            <TableCell>
              <span className="block w-full text-right text-sm font-semibold">
                {getNumberTwo(order?.total)}
                {currency}
              </span>
            </TableCell>

            <TableCell className="text-xs">
              <Status status={order?.status} />
            </TableCell>

            <TableCell className="text-center">
              <div className="flex flex-col gap-1">
                <SelectStatus id={order._id} order={order} />
                {/*  <SelectPaymentStatus id={order._id} order={order} /> */}
              </div>
            </TableCell>

            <TableCell className="text-right flex justify-end">
              <div className="flex justify-between items-center">
                {/* <PrintReceipt orderId={order._id} order={order} /> */}

                <span className="p-2 cursor-pointer text-gray-400 hover:text-[#8BBB92]">
                  <Link to={`/order/${order._id}`}>
                    <Tooltip id="view" Icon={FiZoomIn} title={t('ViewInvoice')} bgColor="#12544F" />
                  </Link>
                </span>
              </div>
            </TableCell>

            {/* Tracking Number */}
            <TableCell className="text-xs">
              {order?.trackingNumber ? (
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-gray-700 font-semibold break-all">
                    {order.trackingNumber}
                  </span>

                  <button
                    onClick={() => handleTracking(order)}
                    className="text-xs p-1 rounded-md border border-blue-500 bg-blue-500 text-white hover:bg-blue-600 transition"
                  >
                    View
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <button
                    onClick={() => handleTracking(order)}
                    className="text-xs p-2 px-5 rounded-md border border-[#2A835F] bg-[#2A835F] text-white hover:bg-[#8BBB92] transition font-medium"
                  >
                    Add
                  </button>
                </div>
              )}
            </TableCell>
          </TableRow>
        )
      })}
    </TableBody>
  )
}

export default OrderTable
