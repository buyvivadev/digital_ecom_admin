import { useEffect } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

//internal import
import useAsync from "@/hooks/useAsync";
import CategoryServices from "@/services/CategoryServices";
import useUtilsFunction from "@/hooks/useUtilsFunction";

const ParentCategory = ({
  selectedCategory,
  setSelectedCategory,
  setDefaultCategory,
}) => {
  const { data } = useAsync(CategoryServices?.getAllCategory);

  const { showingTranslateValue } = useUtilsFunction();

  const flattenCategories = (categories = []) => {
    let result = [];

    categories.forEach((category) => {
      result.push({
        _id: category._id,
        name: showingTranslateValue(category.name),
      });

      if (category.children && category.children.length > 0) {
        result = result.concat(flattenCategories(category.children));
      }
    });

    return result;
  };

  const categoryOptions = flattenCategories(data || []);

  // Default Home
  useEffect(() => {
    if (
      data &&
      data.length > 0 &&
      (!selectedCategory || selectedCategory.length === 0)
    ) {
      const homeCategory = {
        _id: data[0]._id,
        name: showingTranslateValue(data[0].name),
      };

      setSelectedCategory([homeCategory]);
      setDefaultCategory([homeCategory]);
    }
  }, [data]);

  const handleSelect = (value) => {
    const category = categoryOptions.find((item) => item._id === value);

    if (!category) return;

    setSelectedCategory((prev) => {
      const exists = prev?.find((item) => item._id === category._id);

      if (exists) return prev;

      return [...prev, category];
    });

    setDefaultCategory([category]);
  };

  const handleRemoveCategory = (id) => {
    const updated = selectedCategory.filter((item) => item._id !== id);

    setSelectedCategory(updated);

    if (updated.length > 0) {
      setDefaultCategory([updated[0]]);
    } else {
      setDefaultCategory([]);
    }
  };

  return (
    <div>
      <Select onValueChange={handleSelect}>
        <SelectTrigger className="h-11 rounded-sm">
          <SelectValue placeholder="Select Category" />
        </SelectTrigger>

        <SelectContent>
          {categoryOptions.map((category) => (
            <SelectItem key={category._id} value={category._id}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Selected Categories */}
      <div className="flex flex-wrap gap-2 mt-3">
        {selectedCategory?.map((cat) => (
          <div
            key={cat._id}
            className="flex items-center gap-2 px-3 py-1 rounded bg-emerald-100 text-emerald-700 text-sm"
          >
            <span>{cat.name}</span>

            <button
              type="button"
              onClick={() => handleRemoveCategory(cat._id)}
              className="text-xs hover:text-red-500"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ParentCategory;
