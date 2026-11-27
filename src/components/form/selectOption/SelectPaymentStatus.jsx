import React, { useContext } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

//internal import
import OrderServices from "@/services/OrderServices";
import { notifySuccess, notifyError } from "@/utils/toast";
import { SidebarContext } from "@/context/SidebarContext";
import { useQueryClient } from "@tanstack/react-query";

const SelectPaymentStatus = ({ id, order }) => {
  const queryClient = useQueryClient();
  const { setIsUpdate } = useContext(SidebarContext);
  const handleChangePaymentStatus = (id, paymentStatus) => {
    OrderServices.updateOrder(id, { paymentStatus })
      .then((res) => {
        notifySuccess(res.message);
        queryClient.invalidateQueries({
          queryKey: ["dashboardRecentOrder"],
          exact: false,
        });
        setIsUpdate(true);
      })
      .catch((err) => notifyError(err.message));
  };

  return (
    <Select
      onValueChange={(value) => handleChangePaymentStatus(id, value)}
      className="h-8"
    >
      <SelectTrigger className="h-8 capitalize">
        <SelectValue placeholder={order?.payment?.status} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="paid">Paid</SelectItem>
        <SelectItem value="pending">Pending</SelectItem>
        <SelectItem value="failed">Failed</SelectItem>
        <SelectItem value="expired">Expired</SelectItem>
        <SelectItem value="cancelled">Cancelled</SelectItem>
      </SelectContent>
    </Select>
  );
};

export default SelectPaymentStatus;
