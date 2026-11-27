import React from "react";
import Scrollbars from "react-custom-scrollbars-2";

// internal
import Title from "@/components/form/others/Title";
import InputArea from "@/components/form/input/InputArea";
import LabelArea from "@/components/form/selectOption/LabelArea";
import DrawerButton from "@/components/form/button/DrawerButton";
import Error from "@/components/form/others/Error";

const TrackingDrawer = ({
  id,
  register,
  handleSubmit,
  onSubmit,
  errors,
  isSubmitting,
  trackingValue,
}) => {
  return (
    <>
      {/* Header */}
      <div className="w-full relative p-6 border-b bg-gray-50 dark:bg-gray-800">
        <Title
          title={trackingValue ? "Update Tracking" : "Add Tracking"}
          description="Add tracking number for this order"
        />
      </div>

      {/* Body */}
      <Scrollbars className="w-full md:w-7/12 lg:w-8/12">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="px-6 pt-8 pb-40">
            <div className="grid grid-cols-6 gap-3 mb-6">
              <LabelArea label="Tracking Number" />

              <div className="col-span-8 sm:col-span-4">
                <InputArea
                  register={register}
                  name="trackingNumber"
                  type="text"
                  placeholder="Enter tracking number"
                  defaultValue={trackingValue}
                  onChange={(e) => {
                    let value = e.target.value;
                    value = value.replace(/[^a-zA-Z0-9]/g, "");
                    value = value.slice(0, 13);
                    e.target.value = value;
                  }}
                />

                <Error errorName={errors.trackingNumber} />
              </div>
            </div>
          </div>

          <DrawerButton id={id} title="Tracking" isSubmitting={isSubmitting} />
        </form>
      </Scrollbars>
    </>
  );
};

export default TrackingDrawer;
