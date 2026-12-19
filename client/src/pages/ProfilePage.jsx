import { useState } from 'react'

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false)

  const [user, setUser] = useState({
    name: 'Sahil Agarwal',
    email: 'sahil@example.com',
    avatar: 'https://i.pravatar.cc/150?img=12',
  })

  const [originalUser, setOriginalUser] = useState(user)

  function handleChange(e) {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    })
  }

  function handleEdit() {
    setOriginalUser(user)
    setIsEditing(true)
  }

  function handleCancel() {
    setUser(originalUser)
    setIsEditing(false)
  }

  function handleSave() {
    setOriginalUser(user)
    setIsEditing(false)
  }

  return (
    <div className="min-h-screen bg-[#09090b] p-8 text-white">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8">
          <h1 className="text-3xl font-bold">My Profile</h1>
          <p className="mt-2 text-gray-400">
            Manage your personal information and contributions.
          </p>
        </div>

        <div className="mb-6 rounded-2xl border border-zinc-800 bg-[#111113] p-8">
          <div className="flex flex-col items-center gap-6 sm:flex-row">

            <img
              src={user.avatar}
              alt="Profile"
              className="h-24 w-24 rounded-full border-2 border-blue-500 object-cover"
            />

            <div className="flex-1 text-center sm:text-left">
              {isEditing ? (
                <input
                  name="name"
                  value={user.name}
                  onChange={handleChange}
                  className="rounded-lg border border-zinc-700 bg-zinc-900 p-2 text-xl"
                />
              ) : (
                <h2 className="text-2xl font-semibold">{user.name}</h2>
              )}

              <p className="mt-2 text-gray-400">{user.email}</p>
              <p className="mt-2 text-sm text-green-400">● Active Member</p>
            </div>

            {!isEditing && (
              <button
                onClick={handleEdit}
                className="rounded-lg bg-blue-600 px-5 py-2 hover:bg-blue-700"
              >
                Edit Profile
              </button>
            )}
          </div>

          {isEditing && (
            <div className="mt-6 border-t border-zinc-800 pt-6">
              <label className="mb-2 block text-sm text-gray-400">
                Avatar URL
              </label>

              <input
                name="avatar"
                value={user.avatar}
                onChange={handleChange}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3"
              />

              <div className="mt-4 flex gap-3">
                <button
                  onClick={handleSave}
                  className="rounded-lg bg-green-600 px-5 py-2 hover:bg-green-700"
                >
                  Save Changes
                </button>

                <button
                  onClick={handleCancel}
                  className="rounded-lg bg-zinc-700 px-5 py-2 hover:bg-zinc-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mb-6 rounded-2xl border border-zinc-800 bg-[#111113] p-8">
          <h2 className="mb-5 text-xl font-semibold">My Domains</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-zinc-900 p-5">
              <h3 className="font-semibold">Web Development</h3>
              <p className="mt-2 text-sm text-blue-400">Frontend Member</p>
            </div>

            <div className="rounded-xl bg-zinc-900 p-5">
              <h3 className="font-semibold">Technical</h3>
              <p className="mt-2 text-sm text-purple-400">Member</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-[#111113] p-8">
          <h2 className="mb-5 text-xl font-semibold">
            Contribution Summary
          </h2>

          <div className="rounded-xl bg-zinc-900 p-6 text-center">
            <h3 className="text-4xl font-bold text-blue-400">--</h3>
            <p className="mt-2 text-gray-400">Tasks Completed</p>
            <p className="mt-3 text-sm text-gray-500">
              Contribution tracking will be available soon.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}