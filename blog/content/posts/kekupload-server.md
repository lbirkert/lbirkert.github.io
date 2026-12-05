---
title: "KekUpload Server"
date: 2022-02-19
category: "Rust backend"
summary: "A chunked HTTP upload backend in Rust with embeds, hashing and a small REST API."
---

Uploading a large file in one request is fragile. The idea behind KekUpload Server is to split an upload into chunks, hash the result and hand back a stable file id. It is a Rust backend that started as a GamePowerX starter project and grew into a small HTTP API with downloads, embeds and Docker support.

## 6 February 2022: a rough first server

Let's start with the initial commit. The project already has a Cargo workspace, a Diesel setup, config constants and routes for uploading and downloading. The log from that day is honest: "Please help", then "I hate rust". A database connection pool arrives on 11 February after a fix commit for "a lot of stuff".

The core state is simple. A mutex protected map holds active uploads, and the rest is paths and pool handles.

```rust
let state = UploadState {
    map: Mutex::new(HashMap::new()),
    tmp_dir,
    upload_dir,
    web_dir,
    pool,
    embed_description,
    embed_color,
    download_url,
    chunk_size,
};
```

Next step is the upload lifecycle. A stream id is created, chunks are written into a temporary file while SHA-1 runs, and `finish` verifies the hash before moving the file into the upload directory and writing a database row.

```rust
if file_hash.eq(&hash) {
    fs::rename(file_path, state.upload_dir.clone() + &file_hash).await?;

    let id = random::random_b64(config::FILE_ID_LENGTH);
    let new_file = file::File {
        id: id.clone(),
        ext: entry.ext.clone(),
        hash: file_hash,
    };

    map_qres(new_file.create(db_connection), "Error while inserting file")?;
    Ok(web::Json(json!({ "id": id })))
}
```

This shows that the hash does real work: it validates the completed upload and becomes the storage name at the same time.

## February 2022: the API fills out

Between 12 and 14 February the routes arrive in order. Download, remove, CORS fixes, then an embed route and API documentation. There is a commit called "Too many status code", which tells us the error model was getting out of hand. By 19 February web hosting and a Dockerfile follow, plus a container publish workflow.

The download chunk route reuses a stream adapter that seeks to an offset and reads at most a fixed number of bytes. That is what lets a client resume or fetch a file in parts.

```rust
pub fn new_chunked_read(
    size: u64,
    offset: u64,
    file: File,
) -> impl Stream<Item = Result<Bytes, Error>> {
    ChunkedReadFile {
        size,
        offset,
        state: ChunkedReadFileState::File { file: Some(file) },
        counter: 0,
        callback: chunked_read_file_callback,
    }
}
```

## Where it stands

The server is complete enough to be used through a Svelte client, a C# CLI and TypeScript and C# libraries. It needs Rust nightly and a PostgreSQL database, and the README documents both Docker and local builds. The project is a good example of a first backend that grew one route at a time and ended up with a real API surface.

## Links

- [Source](https://github.com/GamePowerX/kekupload-server)
- [API docs](https://gamepowerx.com/kekupload-server/docs/api/)
- [Web client](https://github.com/GamePowerX/kekupload-client)
