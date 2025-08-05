import React, { useEffect, useRef, useState } from 'react';
import YouTube, { type YouTubeEvent } from 'react-youtube';
import { formatMilliseconds } from '../utils';


type Props = {
	videoId: string | null,
	startTime: number,
	endTime: number,
}

export default function VideoPlayer(props: Props) {
	const {
		videoId,
		startTime,
		endTime
	} = props

	const ref = useRef<YouTube | null>(null)
	const [currentTime, setCurrentTime] = useState(0)

	useEffect(
		() => {
			if (!ref.current) {
				return
			}

			console.log(ref.current)
			ref.current.getInternalPlayer().seekTo(startTime / 1000)

			let frameId: number
			async function checkTime() {
				if (ref.current === null) {
					return
				}

				const currentTime = await ref.current.getInternalPlayer().getCurrentTime();
				setCurrentTime(currentTime * 1000)

				if (currentTime * 1000 < startTime || currentTime * 1000 > endTime) {
					ref.current.getInternalPlayer().seekTo(startTime / 1000);
				}

				frameId = requestAnimationFrame(checkTime);
			};

			checkTime()

			return () => {
				cancelAnimationFrame(frameId)
			}
		},
		[
			videoId,
			startTime,
			endTime
		]
	)

	if (!videoId) {
		return <div>Select a video to preview</div>;
	}

	return (
		<section>
			<YouTube
				ref={ref}
				key={videoId}
				videoId={videoId}
				opts={{ playerVars: { autoplay: 1 } }}
				style={{ width: '100%', overflow: 'hidden' }}
			/>
			<div className="grid" style={{ paddingBlock: 'var(--pico-spacing)' }}>
				<code>{formatMilliseconds(startTime)}/{formatMilliseconds(endTime)}</code>
				<code>{formatMilliseconds(currentTime)}</code>
			</div>
		</section>
	);
}

