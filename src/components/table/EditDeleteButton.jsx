import React from "react";
import { useTranslation } from "react-i18next";
import { FiEdit, FiTrash2, FiZoomIn } from "react-icons/fi";

import Tooltip from "@/components/tooltip/Tooltip";

const EditDeleteButton = ({
  id,
  title,
  parent,
  children,
  selectedIds,
  handleUpdate,
  handleModalOpen,
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex justify-end text-right">
      {children?.length > 0 ? (
        <>
          <a
            href={`/categories/${parent?._id}`}
            className="p-2 text-gray-400 hover:text-[#8BBB92]"
          >
            <Tooltip
              id="view"
              Icon={FiZoomIn}
              title={t("View")}
              bgColor="#2A835F"
            />
          </a>

          <button
            disabled={selectedIds?.length > 0}
            onClick={() => handleUpdate(id)}
            className="p-2 text-gray-400 hover:text-[#8BBB92]"
          >
            <Tooltip
              id="edit"
              Icon={FiEdit}
              title={t("Edit")}
              bgColor="#2A835F"
            />
          </button>
        </>
      ) : (
        <button
          disabled={selectedIds?.length > 0}
          onClick={() => handleUpdate(id)}
          className="p-2 text-gray-400 hover:text-[#8BBB92]"
        >
          <Tooltip
            id="edit"
            Icon={FiEdit}
            title={t("Edit")}
            bgColor="#2A835F"
          />
        </button>
      )}

      {/* DELETE*/}
      <button
        disabled={selectedIds?.length > 0}
        onClick={() => handleModalOpen(id, title)}
        className="p-2 text-gray-400 hover:text-red-600"
      >
        <Tooltip
          id="delete"
          Icon={FiTrash2}
          title={t("Delete")}
          bgColor="#EF4444"
        />
      </button>
    </div>
  );
};

export default EditDeleteButton;
