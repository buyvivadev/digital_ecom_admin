import { TableBody, TableCell, TableRow } from '@/components/ui/table'
import { formatThai } from '@/utils/thaiTime'
import { t } from 'i18next'
import React from 'react'
import { FiZoomIn } from 'react-icons/fi'
import { Link } from 'react-router-dom'

// import global setting
import useUtilsFunction from '@/hooks/useUtilsFunction'

//internal import
import { useAction } from '@/context/ActionContext'
import useToggleDrawer from '@/hooks/useToggleDrawer'
import Tooltip from '@/components/tooltip/Tooltip'
import EditDeleteButton from '@/components/table/EditDeleteButton'

const CustomerTable = ({ customers }) => {
  const { handleModalOpen, handleUpdate } = useToggleDrawer()

  // global setting
  const { globalSetting } = useUtilsFunction()

  const { selectedIds } = useAction()

  return (
    <>
      <TableBody>
        {customers?.map((user) => (
          <TableRow key={user._id}>
            <TableCell>
              <span className="font-semibold uppercase text-xs">
                {user?._id?.substring(20, 24)}
              </span>
            </TableCell>
            <TableCell>
              <span className="text-sm">
                {formatThai(user.createdAt, globalSetting?.default_date_format || 'MMM D, YYYY')}
              </span>
            </TableCell>
            <TableCell>
              <span className="text-sm">{user.name}</span>
            </TableCell>
            <TableCell>
              <span className="text-sm">{user.email}</span>{' '}
            </TableCell>
            <TableCell>
              <span className="text-sm font-medium">{user.phone}</span>
            </TableCell>

            <TableCell>
              <div className="flex justify-end text-right">
                <div className="p-2 cursor-pointer text-gray-400 hover:text-[#8BBB92]">
                  {' '}
                  <Link to={`/customer-order/${user._id}`}>
                    <Tooltip id="view" Icon={FiZoomIn} title={t('ViewOrder')} bgColor="#8BBB92" />
                  </Link>
                </div>

                <EditDeleteButton
                  id={user?._id}
                  title={user.name}
                  selectedIds={selectedIds}
                  handleUpdate={handleUpdate}
                  handleModalOpen={handleModalOpen}
                />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </>
  )
}

export default CustomerTable
