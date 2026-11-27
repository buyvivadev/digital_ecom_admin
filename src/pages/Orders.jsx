import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { CustomPagination as Pagination } from '@/components/ui/pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Table, TableContainer, TableHeader, TableRow, TableHead } from '@/components/ui/table'
import { useContext, useState } from 'react'
import { IoCloudDownloadOutline } from 'react-icons/io5'
import { useTranslation } from 'react-i18next'

// internal
import { notifyError, notifySuccess } from '@/utils/toast'
import useFilter from '@/hooks/useFilter'
import OrderServices from '@/services/OrderServices'
import NotFound from '@/components/table/NotFound'
import PageTitle from '@/components/Typography/PageTitle'
import { SidebarContext } from '@/context/SidebarContext'
import OrderTable from '@/components/order/OrderTable'
import TableLoading from '@/components/preloader/TableLoading'
import useUtilsFunction from '@/hooks/useUtilsFunction'
import AnimatedContent from '@/components/common/AnimatedContent'

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'

import MainDrawer from '@/components/drawer/MainDrawer'
import TrackingDrawer from '@/components/drawer/TrackingDrawer'
import { useForm } from 'react-hook-form'
import { useAction } from '@/context/ActionContext'

const Orders = () => {
  const {
    time,
    setTime,
    status,
    endDate,
    setStatus,
    startDate,
    currentPage,
    searchText,
    searchRef,
    method,
    setMethod,
    handleChangePage,
    handleSubmitForAll,
    resultsPerPage,
  } = useContext(SidebarContext)

  const { t } = useTranslation()

  const [selectedOrder, setSelectedOrder] = useState(null)

  const queryClient = useQueryClient()
  const { setOpenDrawer } = useAction()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm()

  // Submit tracking
  const onSubmitTracking = async (data) => {
    try {
      await OrderServices.updateTracking(selectedOrder._id, {
        trackingNumber: data.trackingNumber,
      })

      notifySuccess(t('Add Tracking Successfully!') || 'Add tracking number successfully!')

      setOpenDrawer(false)
      setSelectedOrder(null)
      reset()

      queryClient.invalidateQueries({ queryKey: ['allOrders'], exact: false })
    } catch (err) {
      notifyError(err?.response?.data?.message || err?.message)
    }
  }

  // Orders
  const { data, isLoading: loading } = useQuery({
    queryKey: [
      'allOrders',
      time,
      method,
      status,
      currentPage,
      startDate,
      endDate,
      resultsPerPage,
      searchText,
    ],
    queryFn: () =>
      OrderServices.getAllOrders({
        day: time,
        method,
        status,
        page: currentPage,
        startDate,
        endDate,
        limit: resultsPerPage,
        customerName: searchText,
      }),
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: keepPreviousData,
  })

  const { dataTable, serviceData } = useFilter(data?.orders)

  return (
    <>
      <div className="lg:flex lg:items-center lg:justify-between py-8 gap-2">
        <PageTitle>{t('Orders')}</PageTitle>
      </div>

      <AnimatedContent>
        <Card className="mb-4">
          <CardContent>
            <form onSubmit={handleSubmitForAll}>
              <div className="grid md:grid-cols-5 gap-4 pt-5 pb-3">
                <Input
                  ref={searchRef}
                  type="search"
                  name="search"
                  placeholder={t('SearchCustomerName')}
                />

                <Select onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('Status')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Delivered">{t('PageOrderDelivered')}</SelectItem>
                    <SelectItem value="Pending">{t('PageOrderPending')}</SelectItem>
                    <SelectItem value="Processing">{t('PageOrderProcessing')}</SelectItem>
                    <SelectItem value="Cancel">{t('OrderCancel')}</SelectItem>
                  </SelectContent>
                </Select>

                <Select onValueChange={setTime}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('Orderlimits')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">{t('DaysOrders5')}</SelectItem>
                    <SelectItem value="7">{t('DaysOrders7')}</SelectItem>
                    <SelectItem value="15">{t('DaysOrders15')}</SelectItem>
                    <SelectItem value="30">{t('DaysOrders30')}</SelectItem>
                  </SelectContent>
                </Select>

                <Select onValueChange={setMethod}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('Method')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">{t('Cash')}</SelectItem>
                    <SelectItem value="Card">{t('Card')}</SelectItem>
                    <SelectItem value="Credit">{t('Credit')}</SelectItem>
                  </SelectContent>
                </Select>

                {/* <Button type="button">
                  {t("DownloadAllOrders")}
                  <IoCloudDownloadOutline />
                </Button> */}
              </div>
            </form>

            {loading ? (
              <TableLoading row={12} col={7} />
            ) : serviceData?.length ? (
              <TableContainer>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('InvoiceNo')}</TableHead>
                      <TableHead>{t('TimeTbl')}</TableHead>
                      <TableHead>{t('CustomerName')}</TableHead>
                      {/*<TableHead>{t("MethodTbl")}</TableHead>*/}
                      <TableHead>{t('AmountTbl')}</TableHead>
                      <TableHead>{t('OderStatusTbl')}</TableHead>
                      <TableHead>{t('ActionTbl')}</TableHead>
                      <TableHead>{t('InvoiceTbl')}</TableHead>
                      <TableHead>{t('Tracking')}</TableHead>
                    </TableRow>
                  </TableHeader>

                  <OrderTable orders={dataTable} setSelectedOrder={setSelectedOrder} />
                </Table>
              </TableContainer>
            ) : (
              <NotFound title={t('NoOrders')} />
            )}

            <div className="mt-4 flex justify-center">
              <Pagination
                resultsperpage={resultsPerPage}
                totalresults={data?.totalDoc}
                onChange={handleChangePage}
              />
            </div>
          </CardContent>
        </Card>
      </AnimatedContent>

      <MainDrawer>
        {selectedOrder && (
          <TrackingDrawer
            id={selectedOrder._id}
            trackingValue={selectedOrder.trackingNumber}
            register={register}
            handleSubmit={handleSubmit}
            onSubmit={onSubmitTracking}
            errors={errors}
            isSubmitting={false}
          />
        )}
      </MainDrawer>
    </>
  )
}

export default Orders
