import Link from 'next/link'

import Section from '@/components/shared/Section'
import Button from '@/components/button/Button'
import Donation from '@/components/shared/Donation'
import { snap } from '@/app/fonts'

import { getDonationsPage } from '@/lib/actions/donation.actions'

import constants from '@/constants/data.json'

//Dynamically rendered page
export const revalidate = 0

import type { Metadata } from 'next'
export const metadata: Metadata = {
	title: 'Wpłaty',
	description: 'Lista wszystkich wpłat od naszych darczyńców.',
	//The list contains names of the donors, so it shouldn't be in the search results
	robots: {
		index: false,
	},
	alternates: {
		canonical: '/Wplaty',
	},
}

type DonationItem = {
	_id: string,
	name: string,
	comment: string,
	amount: number,
	createdAt: Date
}

async function Wplaty({ searchParams } : { searchParams: { strona?: string }}) {
	const response = await getDonationsPage(parseInt(searchParams.strona || '1', 10) || 1)
	const data: { donations: DonationItem[], currentPage: number, totalPages: number } | null = response ? JSON.parse(response) : null

	return (
		<Section className='container mx-auto'>
			<h1 className={`${snap.className} text-primary text-[2rem] text-center`}>
				{constants.donations.pageTitle}
			</h1>
			{!data && <p>Nie udało się załadować wpłat. Spróbuj ponownie później.</p>}
			{data &&
				<>
					<div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1rem]'>
						{data.donations.map(item => (
							<Donation
								key={item._id}
								displayInRow={false}
								name={item.name}
								comment={item.comment}
								date={item.createdAt}
								amount={item.amount}
							/>
						))}
					</div>
					{data.totalPages > 1 &&
						<nav aria-label='Strony z wpłatami' className='flex flex-wrap justify-center items-center gap-[1rem]'>
							{data.currentPage > 1 &&
								<Link href={`/Wplaty?strona=${data.currentPage - 1}`}>
									<Button appearance='outline'>Poprzednia</Button>
								</Link>
							}
							<p>Strona {data.currentPage} z {data.totalPages}</p>
							{data.currentPage < data.totalPages &&
								<Link href={`/Wplaty?strona=${data.currentPage + 1}`}>
									<Button appearance='outline'>Następna</Button>
								</Link>
							}
						</nav>
					}
				</>
			}
		</Section>
	)
}

export default Wplaty
