function App() {
	return (
		<div className="flex justify-center items-center bg-linear-to-br from-blue-50 to-indigo-100 p-4 min-h-screen">
			<div className="bg-white shadow-xl p-8 rounded-2xl w-full max-w-2xl">
				<div className="space-y-6 text-center">
					<h1 className="font-bold text-gray-900 text-4xl">
						HackScore-AI
					</h1>
					<p className="text-gray-600 text-xl">
						Real-Time AI Judging for Hackathon Pitches
					</p>

					<div className="gap-4 grid grid-cols-2 mt-8">
						<div className="bg-blue-50 p-6 rounded-xl">
							<h3 className="mb-2 font-semibold text-blue-900 text-lg">
								✨ AI Evaluation
							</h3>
							<p className="text-blue-700 text-sm">
								Multi-agent judging with LangGraph
							</p>
						</div>

						<div className="bg-indigo-50 p-6 rounded-xl">
							<h3 className="mb-2 font-semibold text-indigo-900 text-lg">
								⚡ Real-Time
							</h3>
							<p className="text-indigo-700 text-sm">
								Live streaming feedback via SSE
							</p>
						</div>

						<div className="bg-purple-50 p-6 rounded-xl">
							<h3 className="mb-2 font-semibold text-purple-900 text-lg">
								📊 Transparent
							</h3>
							<p className="text-purple-700 text-sm">
								Fixed rubric with 5 categories
							</p>
						</div>

						<div className="bg-pink-50 p-6 rounded-xl">
							<h3 className="mb-2 font-semibold text-pink-900 text-lg">
								💾 Persistent
							</h3>
							<p className="text-pink-700 text-sm">
								Replay evaluations anytime
							</p>
						</div>
					</div>

					<div className="mt-8 pt-6 border-gray-200 border-t">
						<p className="text-gray-500 text-sm">
							🚀 React + Vite + TypeScript + Tailwind CSS v4
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}

export default App;
