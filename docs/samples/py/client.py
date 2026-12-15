# docs:start
import os

from ownsend import Ownsend

# Without arguments the client reads OWNSEND_API_KEY and OWNSEND_BASE_URL.
client = Ownsend(os.environ["OWNSEND_API_KEY"], base_url="https://ownsend.example.com")
# docs:end
