import React from 'react'

const Status = ({status}) => {
  return (
    <div>
      {status === "authorized" ? (
        <span className="bg-[#5CD4A2] text-white py-1 px-2 rounded-md text-xs font-semibold">Authorized</span>
      ):(
        <span className="bg-red-500 text-white py-1 px-2 rounded-md text-xs font-semibold">Unauthorized</span>
      )}
    </div>
  )
}

export default Status
