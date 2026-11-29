FROM debian:bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends bash coreutils findutils grep gawk sed procps passwd \
    && rm -rf /var/lib/apt/lists/*

RUN useradd --create-home --uid 1000 --shell /bin/bash student \
    && mkdir -p /opt/seclearn-lab \
    && chown root:root /opt/seclearn-lab

COPY --chown=root:root lab/auth.log /opt/seclearn-lab/auth.log
RUN chmod 644 /opt/seclearn-lab/auth.log

USER 1000:1000
ENV HOME=/home/student
WORKDIR /home/student
CMD ["/bin/bash", "--noprofile", "--norc", "-i"]
