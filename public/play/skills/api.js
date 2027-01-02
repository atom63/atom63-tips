// Stand-in for the server. Every call takes `api.delay` ms. A call fails when `api.failNext` is true, or now and then by itself.
window.api = (() => {
  let id = 4
  let folders = [
    { id: 1, name: 'Design essays', articles: 24 },
    { id: 2, name: 'To read on the train', articles: 7 },
    { id: 3, name: 'Recipes', articles: 31 },
    { id: 4, name: 'Long reads about cities and maps', articles: 2 },
  ]
  const api = { delay: 1200, failNext: false, failRate: 0.1, log: [] }
  const call = (name, args, run) =>
    new Promise((resolve, reject) => {
      api.log.push([name, ...args])
      setTimeout(() => {
        if (api.failNext || Math.random() < api.failRate) {
          api.failNext = false
          reject(new Error('503'))
        } else resolve(run())
      }, api.delay)
    })
  api.list = () => call('list', [], () => folders.map(f => ({ ...f })))
  api.add = name => call('add', [name], () => { const f = { id: ++id, name, articles: 0 }; folders.push(f); return { ...f } })
  api.rename = (fid, name) => call('rename', [fid, name], () => { const f = folders.find(x => x.id === fid); f.name = name; return { ...f } })
  api.remove = fid => call('remove', [fid], () => { folders = folders.filter(x => x.id !== fid) })
  return api
})()
