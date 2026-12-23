import Link from 'next/link'

import Section from '@/components/shared/Section'
import Button from '@/components/button/Button'

import { snap } from '@/app/fonts'
import data from '@/constants/data.json'

import Slide from '@/components/animations/Slide'

function Hero() {
	return (
		<Section 
			className='
				relative
				text-primary
				min-h-screen
			'
		>
			<Slide className='pointer-events-auto relative' value={50} verticalDirection='down'>
				<header 
					className={`
						text-center
						flex flex-col 
						justify-center items-center
						${snap.className}
					`}
				>
					<p className='text-[2rem]'>
						Fundacja
					</p>
					<h1 className='text-[3rem]'>
						{data.hero.mainText}
					</h1>
				</header>
			</Slide>
			<Slide className='pointer-events-auto relative' value={50} verticalDirection='up'>
				<div className='flex flex-col items-center gap-[1.5rem]'>
					<div className='max-w-[36rem] p-[1.5rem] rounded-[2rem] outline outline-1 outline-primary text-center flex flex-col gap-[0.5rem]'>
						<p className='font-bold text-[1.25rem]'>
							{data.donationsPaused.title}
						</p>
						<p>
							{data.donationsPaused.description}
						</p>
					</div>
					<Link href='#onas'>
						<Button appearance='outline'>
							O nas
						</Button>
					</Link>
				</div>
			</Slide>
		</Section>
	)
}

export default Hero