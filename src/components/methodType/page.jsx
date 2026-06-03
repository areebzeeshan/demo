import React from "react";

const MethodType = ({ methodType }) => {
  const prefix = methodType.split("-")[0];

  return (
    <div>
      {methodType === `${prefix}-recieving` ? (
        <span className="bg-[#5CD4A2] text-white py-1 px-2 rounded-md text-xs font-semibold">
          {prefix} Recieving
        </span>
      ) : (
        <span className="bg-red-500 text-white py-1 px-2 rounded-md text-xs font-semibold">
          {prefix} Payment
        </span>
      )}
    </div>
  );
};

export default MethodType;
