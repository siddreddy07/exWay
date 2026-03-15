import MindSpaceLg from '@/components/MindSpaceLg'
import React from 'react'

const MindSpace = () => {
  return (
    <div className='w-full'>

            <div className='w-full h-[90%] lg:h-[88%] xl:h-[89%] px-2 top-20 fixed custom-scrollbar hidden lg:block'>
                <MindSpaceLg/>
            </div>

    </div>
  )
}

export default MindSpace