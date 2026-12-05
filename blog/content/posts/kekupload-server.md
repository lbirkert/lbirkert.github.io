---
title: "KekUpload Server"
date: 2022-02-19
category: "Rust backend"
summary: "A chunked HTTP upload backend in Rust with embeds, hashing and a small REST API."
---

Uploading a large file in one request is fragile. This guide builds a backend that splits an upload into chunks, hashes the result and hands back a stable file id.

## Start with shared state

Keep active uploads in a mutex protected map. Everything else is paths and a database pool.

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

Use a connection pool from the start. Handing a single database connection around will fail as soon as two uploads overlap.

## Build the upload lifecycle

Next step is the route trio. Create a stream id, write chunks into a temporary file while SHA-1 runs, then verify the hash before moving the file and writing a database row.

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

The hash does real work. It validates the completed upload and becomes the storage name at the same time, so duplicate content collapses to one file.

## Add downloads and embeds

Let's now focus on reading files back. A download route looks up the id, builds a filename from hash and extension, and returns the file as an attachment. A chunked variant uses a stream adapter that seeks to an offset and reads at most a fixed number of bytes. That is what lets a client resume or fetch a file in parts.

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

An embed route completes the API. Expect error handling to get messy before it gets clean; that usually means the error enum grew faster than the callers.

## Where this leaves us

The server is usable through a Svelte client, a C# CLI and TypeScript and C# libraries. It needs Rust nightly and PostgreSQL, with Docker support for deployment. The useful pattern here is simple: start with one upload route, then add the next route only when the previous one is trusted.

## Links

- [Source](https://github.com/GamePowerX/kekupload-server)
- [API docs](https://gamepowerx.com/kekupload-server/docs/api/)
- [Web client](https://github.com/GamePowerX/kekupload-client)
