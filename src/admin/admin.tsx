import React, { useState, useEffect, type FormEvent } from 'react';
import ReactDOM from 'react-dom/client';
import { extractYouTubeVideoId, formatMilliseconds } from '../utils';
import VideoPlayer from './VideoPlayer.tsx';

interface Video {
	id: number;
	time: string;
	video_id: string;
	start_timestamp: number;
	end_timestamp: number;
}

const api = 'http://localhost:3000';


export default function Admin() {
	const [videos, setVideos] = useState<Video[]>([]);

	const [formState, setFormState] = useState({
		id: -1,
		time: '',
		url: '',
		startTimestamp: 0,
		endTimestamp: 0,
	});

	async function getVideos() {
		const response = await fetch(`${api}/api/videos`);
		const videos: Video[] = await response.json();
		setVideos(videos);
	}

	useEffect(() => {
		getVideos();
	}, []);

	const handleEdit = (video: Video) => {
		setFormState({
			id: video.id,
			time: video.time,
			url: `https://www.youtube.com/watch?v=${video.video_id}`,
			startTimestamp: video.start_timestamp,
			endTimestamp: video.end_timestamp,
		});
	};

	const handleDelete = async (id: number) => {
		await fetch(`${api}/api/videos/${id}`, { method: 'DELETE' });
		getVideos();
	};

	const handleSubmit = async (event: FormEvent) => {
		event.preventDefault();
		const video_id = extractYouTubeVideoId(formState.url);

		const video = {
			time: formState.time,
			video_id,
			start_timestamp: formState.startTimestamp,
			end_timestamp: formState.endTimestamp,
		};

		if (formState.id !== -1) {
			await fetch(`${api}/api/videos/${formState.id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(video),
			});
		} else {
			await fetch(`${api}/api/videos`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(video),
			});
		}

		getVideos();
	};

	const resetForm = () => {
		setFormState({
			id: -1,
			time: '',
			url: '',
			startTimestamp: 0,
			endTimestamp: 0,
		});
	};

	const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const { id, value } = event.target;
		setFormState(prevState => ({ ...prevState, [id]: value }));
	}

	const handleFilmotChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = event.target;
		const match = value.match(/'(.*?)',.*?,(.*?)\);/);

		if (match && match[1] && match[2]) {
			const videoId = match[1];
			const timestampInSeconds = parseFloat(match[2]);
			const timestampInMilliseconds = Math.round(timestampInSeconds * 1000);

			setFormState(prevState => ({
				...prevState,
				url: `https://www.youtube.com/watch?v=${videoId}`,
				startTimestamp: timestampInMilliseconds,
				endTimestamp: timestampInMilliseconds + 2000
			}));
		}
	}

	return (
		<div>
			<h1>Admin - It's Now Tube</h1>
			<div className="grid">
				<form id="video-form" onSubmit={handleSubmit}>
					<h2>Add/Edit Video</h2>
					<input type="hidden" id="id" value={formState.id} />
					<div>
						<label htmlFor="filmot">filmot.com seek</label>
						<input type="text" value="" onChange={handleFilmotChange} />
					</div>
					<div>
						<label htmlFor="time">Time (HH:MM):</label>
						<input type="text" id="time" pattern="[0-2][0-9]:[0-5][0-9]" required value={formState.time} onChange={handleInputChange} />
					</div>
					<div>
						<label htmlFor="url">YouTube Video URL:</label>
						<input type="url" id="url" value={formState.url} onChange={handleInputChange} />
					</div>
					<div className="grid">
						<div>
							<label htmlFor="endTimestamp">Start Timestamp (milliseconds):</label>
							<input type="number" id="startTimestamp" required value={formState.startTimestamp} onChange={handleInputChange} step={200} />
						</div>
						<div>
							<label htmlFor="endTimestamp">End Timestamp (milliseconds):</label>
							<input type="number" id="endTimestamp" required value={formState.endTimestamp} onChange={handleInputChange} step={200} />
						</div>
					</div>

					<div className="grid">
						<button type="button" className="contrast" onClick={resetForm} disabled={formState.id === -1}>
							❌ Cancel
						</button>
						<button type="submit">💾 Save</button>
					</div>
				</form>
				<VideoPlayer videoId={extractYouTubeVideoId(formState.url)} startTime={formState.startTimestamp} endTime={formState.endTimestamp} />
			</div>

			<h2>Videos</h2>
			<table id="videos-table">
				<thead>
					<tr>
						<th>Time</th>
						<th>Video ID</th>
						<th>Start</th>
						<th>End</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{videos.map(video => (
						<tr key={video.id}>
							<td>{video.time}</td>
							<td>{video.video_id}</td>
							<td>
								<code>{formatMilliseconds(video.start_timestamp)} </code>
							</td>
							<td>
								<code>{formatMilliseconds(video.end_timestamp)} </code>
							</td>

							<td className="grid">
								<button className="" onClick={() => handleEdit(video)}>✏️ Edit</button>
								<button className="contrast" onClick={() => handleDelete(video.id)}>
									🗑️ Delete</button>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

ReactDOM.createRoot(document.getElementById('app')!).render(
	<React.StrictMode>
		<Admin />
	</React.StrictMode>,
)
